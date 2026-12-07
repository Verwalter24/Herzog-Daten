import crypto from "node:crypto";

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET fehlt oder ist zu kurz");
  return s;
}
const b64u = (b) => Buffer.from(b).toString("base64url");

/** Signed, tamper-proof token (not encrypted). */
export function sign(obj) {
  const p = b64u(JSON.stringify(obj));
  const h = crypto.createHmac("sha256", secret()).update(p).digest("base64url");
  return p + "." + h;
}
export function verify(tok) {
  if (!tok || typeof tok !== "string") return null;
  const [p, h] = tok.split(".");
  if (!p || !h) return null;
  const e = crypto.createHmac("sha256", secret()).update(p).digest("base64url");
  if (h.length !== e.length || !crypto.timingSafeEqual(Buffer.from(h), Buffer.from(e))) return null;
  try {
    const o = JSON.parse(Buffer.from(p, "base64url").toString());
    if (o.exp && o.exp < Date.now()) return null;
    return o;
  } catch {
    return null;
  }
}

const key = () => crypto.createHash("sha256").update("herzog-enc:" + secret()).digest();
/** AES-256-GCM for refresh tokens and private settings at rest. */
export function enc(text) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const d = Buffer.concat([c.update(String(text), "utf8"), c.final()]);
  return [iv, c.getAuthTag(), d].map(b64u).join(".");
}
export function dec(s) {
  const [iv, tag, d] = String(s).split(".").map((x) => Buffer.from(x, "base64url"));
  const c = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  c.setAuthTag(tag);
  return Buffer.concat([c.update(d), c.final()]).toString("utf8");
}
export const newId = () => crypto.randomUUID();
export const randomToken = () => crypto.randomBytes(24).toString("base64url");
