import { json } from "@/lib/session";
import * as jud from "@/lib/judikatur";
import * as bgbl from "@/lib/bgbl";

/** ?quelle=bgbl → Bundesgesetzblatt, sonst Entscheidungen. */
const src = (req) => (new URL(req.url).searchParams.get("quelle") === "bgbl" ? bgbl : jud);

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Zugang nur für die geplante Claude-Aufgabe: Authorization: Bearer <JUDIKATUR_TOKEN>. */
function authorized(req) {
  const t = process.env.JUDIKATUR_TOKEN || process.env.JUDIKATURR_TOKEN; // Tippfehler-Variante in Vercel
  if (!t || t.length < 24) return false;
  return req.headers.get("authorization") === "Bearer " + t;
}

/** GET ?limit=8 → offene Entscheidungen mit Text · ?import=1 holt vorher neue aus dem RIS. */
/** Diagnose ohne Werte: nur Ja/Nein, damit ein 401 erklärbar ist. */
function why(req) {
  const t = process.env.JUDIKATUR_TOKEN || process.env.JUDIKATURR_TOKEN || "";
  const h = req.headers.get("authorization") || "";
  return { error: "Nicht berechtigt (JUDIKATUR_TOKEN)", tokenGesetzt: !!t, tokenLangGenug: t.length >= 24, headerVorhanden: !!h, headerBearer: h.startsWith("Bearer "), laengeGleich: h.length === t.length + 7 };
}

export async function GET(req) {
  if (!authorized(req)) return json(why(req), 401);
  const u = new URL(req.url);
  try {
    const m = src(req);
    const imp = u.searchParams.get("import") ? await m.importNew() : null;
    const limit = Math.min(15, Math.max(0, Number(u.searchParams.get("limit") ?? 8)));
    return json({ import: imp, ...(await m.pendingForClaude({ limit })), kategorien: m.KATEGORIEN });
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}

/** POST { items: [{ id, kategorie, relevanz, titel, kurz, zusammenfassung, stichworte }], skip: [{ id, grund }] } */
export async function POST(req) {
  if (!authorized(req)) return json({ error: "Nicht berechtigt (JUDIKATUR_TOKEN)" }, 401);
  try { return json(await src(req).saveFromClaude(await req.json())); }
  catch (e) { return json({ error: String(e.message || e) }, 500); }
}
