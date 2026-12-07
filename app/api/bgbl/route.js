import { guard, json } from "@/lib/session";
import { importNew, listAll, news, getOne, markRead } from "@/lib/bgbl";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** ?news=1 · ?id=… · sonst Liste. */
export async function GET(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  const u = new URL(req.url);
  try {
    if (u.searchParams.get("news")) return json({ news: await news() });
    const id = u.searchParams.get("id");
    if (id) { const r = await getOne(id); return r ? json(r) : json({ error: "Nicht gefunden" }, 404); }
    return json(await listAll());
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}

/** { op: "import" } · { op: "read", id } */
export async function POST(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  try {
    const b = await req.json().catch(() => ({}));
    if (b.op === "import") return json(await importNew({ periode: "EinemMonat" }));
    if (b.op === "read" && b.id) { await markRead(String(b.id), b.v !== false); return json({ ok: true }); }
    return json({ error: "Unbekannte Aktion" }, 400);
  } catch (e) { return json({ error: String(e.message || e) }, 500); }
}
