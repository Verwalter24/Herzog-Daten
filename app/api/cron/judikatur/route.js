import { importNew, processPending, openaiEnabled } from "@/lib/judikatur";
import { getUser, json } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Montags: neue Entscheidungen (VwGH, OGH aus dem RIS, BFG aus der Findok) holen. Zusammengefasst werden sie von der geplanten Claude-Aufgabe
 *  (oder per OpenAI, wenn JUDIKATUR_OPENAI=1). */
export async function GET(req) {
  const cron = process.env.CRON_SECRET && req.headers.get("authorization") === "Bearer " + process.env.CRON_SECRET;
  if (!cron && !(await getUser())) return json({ error: "login" }, 401);
  const mode = new URL(req.url).searchParams.get("mode");
  try {
    const imp = mode === "process" ? null : await importNew();
    const pr = openaiEnabled() ? await processPending({ budgetMs: 250000 }) : {};
    return json({ ok: true, import: imp, ...pr });
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}
