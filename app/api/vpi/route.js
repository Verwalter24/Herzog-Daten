import { guard, json } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Statistik Austria Open Data: VPI 2020 (fortgeführt), Gesamtindex = VPICOICOP18-0
const SRC = "https://data.statistik.gv.at/data/OGD_vpi20c18_VPI_2020COICOP18_1.csv";
const MON = ["Jänner", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** Liefert die Indexwerte für die Wertsicherung des Jahres y: Ø (y-2) gegen Ø (y-1); solange Ø (y-1) fehlt, letzter Monat gegen Vorjahresmonat. */
export async function GET(req) {
  const g = await guard(req);
  if (g.error) return g.error;
  try {
    const y = Number(new URL(req.url).searchParams.get("y")) || new Date().getFullYear();
    const r = await fetch(SRC, { cache: "no-store" });
    if (!r.ok) throw new Error("Statistik Austria antwortet mit " + r.status);
    const v = {};
    for (const line of (await r.text()).split(/\r?\n/)) {
      const [zr, code, val] = line.split(";");
      if (code !== "VPICOICOP18-0" || !zr) continue;
      const n = Number(String(val).replace(",", "."));
      if (n > 0) v[zr.replace("VPIZR-", "")] = n;
    }
    const a = String(y - 2), n = String(y - 1);
    if (v[a] && v[n]) return json({ alt: { label: `VPI 2020 Ø ${a}`, wert: v[a] }, neu: { label: `VPI 2020 Ø ${n}`, wert: v[n] }, art: "jahr" });
    const last = Object.keys(v).filter((k) => k.length === 6 && k.startsWith(n)).sort().pop();
    if (last && v[a + last.slice(4)]) {
      const m = MON[Number(last.slice(4)) - 1];
      return json({
        alt: { label: `VPI 2020 ${m} ${a}`, wert: v[a + last.slice(4)] },
        neu: { label: `VPI 2020 ${m} ${n}`, wert: v[last] },
        art: "monat",
        hinweis: `Der Jahresdurchschnitt ${n} ist noch nicht veröffentlicht (Statistik Austria, Mitte Jänner) – vorläufig ${m} ${n} gegen ${m} ${a}. Danach „VPI-Werte neu laden“.`,
      });
    }
    throw new Error("Für " + n + " sind noch keine Indexwerte veröffentlicht.");
  } catch (e) {
    return json({ error: String(e?.message || e) }, 502);
  }
}
