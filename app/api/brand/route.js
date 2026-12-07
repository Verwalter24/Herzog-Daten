import { guard, json } from "@/lib/session";
import { getName, setName, getDesign, setDesign } from "@/lib/brand";

export const dynamic = "force-dynamic";

export async function GET() {
  return json({ name: await getName(), design: await getDesign() });
}

/** { name } speichert einen neuen App-Namen, { design } das gewählte Design (herzog | ftax | datenbank). */
export async function POST(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  try {
    const b = await req.json().catch(() => ({}));
    const out = {};
    if (b.design !== undefined) out.design = await setDesign(b.design);
    if (b.name !== undefined) out.name = await setName(b.name);
    if (!Object.keys(out).length) return json({ error: "Nichts zu speichern" }, 400);
    return json(out);
  } catch (e) { return json({ error: String(e.message || e) }, 400); }
}
