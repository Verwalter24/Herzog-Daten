import { guard, json } from "@/lib/session";
import { importNew, processPending, openaiEnabled, listAll, news, getOne, markRead, fullText } from "@/lib/judikatur";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** ?news=1 · ?id=… · ?text=… (Volltext aus dem RIS) · sonst Bibliothek. */
export async function GET(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  const u = new URL(req.url);
  try {
    if (u.searchParams.get("news")) return json({ news: await news() });
    const id = u.searchParams.get("id");
    if (id) {
      const r = await getOne(id);
      return r ? json(r) : json({ error: "Nicht gefunden" }, 404);
    }
    const t = u.searchParams.get("text");
    if (t) {
      const r = await getOne(t);
      if (!r) return json({ error: "Nicht gefunden" }, 404);
      return json({ text: await fullText(r.html_url), url: r.url });
    }
    return json(await listAll());
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}

/** { op: "refresh" } holt neue Entscheidungen und fasst zusammen · { op: "read", id, value } */
export async function POST(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  try {
    const b = await req.json().catch(() => ({}));
    if (b.op === "read") { await markRead(String(b.id), b.value !== false); return json({ ok: true }); }
    if (b.op === "refresh") {
      const imp = b.import === false ? null : await importNew();
      const pr = openaiEnabled() ? await processPending({ budgetMs: 200000 }) : { offen: 0, claude: true };
      return json({ ok: true, import: imp, ...pr });
    }
    return json({ error: "Unbekannte Aktion" }, 400);
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}
