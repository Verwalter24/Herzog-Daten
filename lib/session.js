import { cookies } from "next/headers";
import { verify } from "./crypto";

export const SESSION = "hz_session";
export const OAUTH = "hz_oauth";

export async function getUser() {
  try {
    const c = (await cookies()).get(SESSION)?.value;
    const s = verify(c);
    return s?.email ? s : null;
  } catch {
    return null;
  }
}

export const allowedList = () =>
  (process.env.ALLOWED_EMAILS || "").toLowerCase().split(/[,;\s]+/).filter(Boolean);
export const isAllowed = (email) => allowedList().includes(String(email || "").toLowerCase());

export function json(v, status = 200) {
  return Response.json(v, { status, headers: { "Cache-Control": "private, no-store" } });
}

/** Rejects cross-site writes and anonymous callers. */
export async function guard(request) {
  if (request && request.method !== "GET") {
    const o = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (o && host && new URL(o).host !== host) return { error: json({ error: "forbidden" }, 403) };
  }
  const user = await getUser();
  if (!user) return { error: json({ error: "login" }, 401) };
  return { user };
}

export function configStatus() {
  return {
    ms: !!(process.env.MS_CLIENT_ID && process.env.MS_CLIENT_SECRET),
    db: !!(process.env.DATABASE_URL || process.env.POSTGRES_URL),
    secret: (process.env.SESSION_SECRET || "").length >= 32,
    allowed: allowedList().length > 0,
    ai: !!(process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY),
  };
}

export const errMsg = (e) => String(e?.message || e || "Fehler").slice(0, 300);
