import { refreshGold } from "@/lib/gold";
import { getUser, json } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Täglich: Goldpreis (USD/oz) + EZB-Kurse (USD, TRY) speichern. */
export async function GET(req) {
  const cron = process.env.CRON_SECRET && req.headers.get("authorization") === "Bearer " + process.env.CRON_SECRET;
  if (!cron && !(await getUser())) return json({ error: "login" }, 401);
  try { return json({ ok: true, ...(await refreshGold()) }); }
  catch (e) { return json({ error: String(e.message || e) }, 500); }
}
