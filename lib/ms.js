import { sql } from "./db";
import { enc, dec } from "./crypto";

/** Nur Anmeldung: Herzog Daten liest weder Mail noch Kalender und speichert keine Microsoft-Tokens. */
export const SCOPES = "openid profile email User.Read";
const GRAPH = "https://graph.microsoft.com/v1.0";

export function baseUrl(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const u = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") || u.host;
  const proto = req.headers.get("x-forwarded-proto") || u.protocol.replace(":", "");
  return proto + "://" + host;
}
export const redirectUri = (req) => baseUrl(req) + "/api/auth/callback";

export function authorizeUrl(req, state) {
  const p = new URLSearchParams({
    client_id: process.env.MS_CLIENT_ID,
    response_type: "code",
    redirect_uri: redirectUri(req),
    response_mode: "query",
    scope: SCOPES,
    state,
    prompt: "select_account",
  });
  return "https://login.microsoftonline.com/organizations/oauth2/v2.0/authorize?" + p;
}

async function tokenCall(tenant, params) {
  const r = await fetch(`https://login.microsoftonline.com/${tenant || "organizations"}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.MS_CLIENT_ID,
      client_secret: process.env.MS_CLIENT_SECRET,
      scope: SCOPES,
      ...params,
    }),
    cache: "no-store",
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j.error_description?.split("\r\n")[0] || j.error || "Anmeldung fehlgeschlagen");
    e.code = j.error || "token_error";
    throw e;
  }
  return j;
}

export const redeemCode = (req, code) =>
  tokenCall("organizations", { grant_type: "authorization_code", code, redirect_uri: redirectUri(req) });

function claims(idToken) {
  try { return JSON.parse(Buffer.from(String(idToken).split(".")[1], "base64url").toString()); } catch { return {}; }
}

const tokens = new Map();

async function graphRaw(token, path, headers = {}) {
  const url = path.startsWith("https://") ? path : GRAPH + path;
  if (!url.startsWith(GRAPH)) throw new Error("Ungültige Graph-Adresse");
  const r = await fetch(url, { headers: { Authorization: "Bearer " + token, ...headers }, cache: "no-store" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j.error?.message || "Microsoft antwortet mit " + r.status);
    e.code = j.error?.code || String(r.status);
    e.status = r.status;
    throw e;
  }
  return j;
}

/** Who signed in, without storing anything. */
export async function profile(t) {
  const c = claims(t.id_token);
  const me = await graphRaw(t.access_token, "/me?$select=mail,userPrincipalName,displayName");
  const email = String(me.mail || me.userPrincipalName || c.preferred_username || "").toLowerCase();
  return { email, name: me.displayName || c.name || email, tenant: c.tid || "organizations" };
}

export async function saveAccount(t, p) {
  if (!t.refresh_token) throw new Error("Microsoft hat keinen Dauerzugriff erteilt (offline_access fehlt)");
  const q = await sql();
  await q`insert into hz_accounts(email,name,tenant,refresh,created)
    values(${p.email},${p.name},${p.tenant},${enc(t.refresh_token)},${Date.now()})
    on conflict(email) do update set name=excluded.name, tenant=excluded.tenant, refresh=excluded.refresh`;
  tokens.set(p.email, { token: t.access_token, exp: Date.now() + (Number(t.expires_in) - 120) * 1000 });
}

export async function listAccounts() {
  const q = await sql();
  return q`select email,name,tenant,refresh,cals from hz_accounts order by created`;
}

export async function accessToken(acc) {
  const c = tokens.get(acc.email);
  if (c && c.exp > Date.now()) return c.token;
  const t = await tokenCall(acc.tenant, { grant_type: "refresh_token", refresh_token: dec(acc.refresh) });
  tokens.set(acc.email, { token: t.access_token, exp: Date.now() + (Number(t.expires_in) - 120) * 1000 });
  if (t.refresh_token) {
    const q = await sql();
    await q`update hz_accounts set refresh=${enc(t.refresh_token)} where email=${acc.email}`;
  }
  return t.access_token;
}

const scoped = new Map();
/** Access token for one extra permission (e.g. Mail.Send) without changing the app's normal sign-in scopes. */
export async function scopedToken(acc, scope) {
  const k = acc.email + " " + scope, c = scoped.get(k);
  if (c && c.exp > Date.now()) return c.token;
  const r = await fetch("https://login.microsoftonline.com/" + (acc.tenant || "organizations") + "/oauth2/v2.0/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: process.env.MS_CLIENT_ID, client_secret: process.env.MS_CLIENT_SECRET, grant_type: "refresh_token", refresh_token: dec(acc.refresh), scope: scope + " offline_access" }),
    cache: "no-store",
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error_description?.split("\r\n")[0] || "Berechtigung fehlt"); e.code = j.error || "token_error"; throw e; }
  scoped.set(k, { token: j.access_token, exp: Date.now() + (Number(j.expires_in) - 120) * 1000 });
  return j.access_token;
}

/** Write call (POST/PATCH/DELETE) against Graph. */
export async function graphSend(acc, method, path, body) {
  const url = GRAPH + path;
  const r = await fetch(url, {
    method,
    headers: { Authorization: "Bearer " + (await accessToken(acc)), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (r.status === 204) return {};
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(j.error?.message || "Microsoft antwortet mit " + r.status);
    e.code = j.error?.code || String(r.status);
    e.status = r.status;
    throw e;
  }
  return j;
}

export async function graph(acc, path, headers) {
  return graphRaw(await accessToken(acc), path, headers);
}

/** Friendly German text for a failed account call. */
export function accountError(e) {
  const c = String(e?.code || "");
  if (c === "invalid_grant" || c === "interaction_required") return "Anmeldung abgelaufen – bitte Konto neu verbinden.";
  if (c === "ErrorAccessDenied" || e?.status === 403) return "Kein Zugriff – Berechtigung fehlt.";
  if (c === "MailboxNotEnabledForRESTAPI") return "Für dieses Konto gibt es kein Postfach.";
  return String(e?.message || "Microsoft ist gerade nicht erreichbar.").slice(0, 200);
}
