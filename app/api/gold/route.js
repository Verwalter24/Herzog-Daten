import { guard, json } from "@/lib/session";
import { goldState, refreshGold, setAufschlag } from "@/lib/gold";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  try { return json(await goldState()); }
  catch (e) { return json({ error: String(e.message || e) }, 500); }
}

/** { aufschlag: number } speichert den Händleraufschlag; { refresh: true } holt sofort neue Kurse. */
export async function POST(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  try {
    const b = await req.json().catch(() => ({}));
    if (b.aufschlag !== undefined) await setAufschlag(b.aufschlag);
    if (b.refresh) await refreshGold();
    return json(await goldState({ ensureToday: false }));
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}
