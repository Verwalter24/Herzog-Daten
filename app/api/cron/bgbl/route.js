import { importNew } from "@/lib/bgbl";
import { getUser, json } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Werktags: neue Kundmachungen im Bundesgesetzblatt holen (Einordnung macht die geplante Claude-Aufgabe). */
export async function GET(req) {
  const cron = process.env.CRON_SECRET && req.headers.get("authorization") === "Bearer " + process.env.CRON_SECRET;
  if (!cron && !(await getUser())) return json({ error: "login" }, 401);
  try { return json({ ok: true, ...(await importNew({ periode: "EinerWoche" })) }); }
  catch (e) { return json({ error: String(e.message || e) }, 500); }
}
