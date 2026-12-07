/**
 * Bundesgesetzblatt (authentisch) aus dem RIS (OGD-API v2.6, Applikation BgblAuth).
 * Geholt werden alle Gesetze (Teil I) und alle Kundmachungen des BMF; Claude ordnet ein und fasst Steuerrelevantes zusammen.
 * Feldnamen laut OGD-RIS API-Handbuch v2.6 und Live-Abfrage (Dez. 2026).
 */
import { sql } from "@/lib/db";
import { KATEGORIEN } from "@/lib/judikatur";

/** Text einer Kundmachung aus der RIS-HTML-Fassung (www. oder ogd.ris.bka.gv.at). */
async function fullText(htmlUrl) {
  if (!htmlUrl || !/^https:\/\/(www\.|ogd\.)?ris\.bka\.gv\.at\//.test(htmlUrl)) throw new Error("Kein Text verfügbar");
  const r = await fetch(htmlUrl, { cache: "no-store" });
  if (!r.ok) throw new Error("RIS antwortet mit " + r.status);
  let h = await r.text();
  h = h.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|h\d|li|tr|table|section)>/gi, "\n")
    .replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
  return h.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

const RIS = "https://data.bka.gv.at/ris/api/v2.6/Bundesrecht";
export { KATEGORIEN };

let migrated = null;
export async function db() {
  const q = await sql();
  if (!migrated) migrated = (async () => {
    await q`create table if not exists hz_bgbl(
      id text primary key, nummer text, teil text, typ text, datum date, titel text, kurztitel text, einbringer text,
      url text, html_url text, pdf_url text, imported timestamptz not null default now(),
      status text not null default 'neu', err text, kategorie text, relevanz int, schlagzeile text, kurz text,
      zusammenfassung text, stichworte text, inkraft text, gelesen boolean not null default false)`;
    await q`create index if not exists hz_bgbl_datum on hz_bgbl(datum desc)`;
  })().catch((e) => { migrated = null; throw e; });
  await migrated;
  return q;
}

const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const txt = (x) => {
  if (x == null) return "";
  if (typeof x === "string" || typeof x === "number") return String(x);
  if (Array.isArray(x)) return x.map(txt).filter(Boolean).join("; ");
  if (typeof x === "object") return txt(x["#text"] ?? x.item ?? Object.values(x));
  return "";
};

function parse(ref) {
  const d = ref?.Data || ref;
  const m = d?.Metadaten || {};
  const t = m.Technisch || {}, a = m.Allgemein || {}, b = m.Bundesrecht || {}, g = b.BgblAuth || {};
  const urls = arr(d?.Dokumentliste?.ContentReference).flatMap((c) => arr(c?.Urls?.ContentUrl));
  const by = (re) => urls.find((u) => re.test(u?.DataType))?.Url || "";
  return {
    id: txt(t.ID),
    nummer: txt(g.Bgblnummer),
    teil: (txt(g.Teil).match(/Teil(\d)/) || [])[1] ? ["", "I", "II", "III"][+txt(g.Teil).match(/Teil(\d)/)[1]] : "",
    typ: txt(g.Typ),
    datum: txt(g.Ausgabedatum).slice(0, 10) || null,
    titel: txt(b.Titel),
    kurztitel: txt(b.Kurztitel),
    einbringer: txt(t.Einbringer),
    url: txt(a.DokumentUrl) || by(/html/i),
    html_url: by(/html/i),
    pdf_url: by(/authentisch/i) || by(/pdf/i),
  };
}

async function page(params, n) {
  const p = new URLSearchParams({ Applikation: "BgblAuth", DokumenteProSeite: "OneHundred", Seitennummer: String(n), ...params });
  const r = await fetch(`${RIS}?${p}`, { cache: "no-store", headers: { accept: "application/json" } });
  if (!r.ok) throw new Error(`RIS Bundesgesetzblatt antwortet mit ${r.status}`);
  const j = await r.json();
  if (j?.OgdSearchResult?.Error) throw new Error("RIS: " + txt(j.OgdSearchResult.Error.Message || j.OgdSearchResult.Error));
  const res = j?.OgdSearchResult?.OgdDocumentResults || {};
  return { hits: Number(txt(res.Hits)) || 0, docs: arr(res.OgdDocumentReference).map(parse).filter((d) => d.id) };
}

/** Neue Kundmachungen holen: Teil I komplett, dazu alles, was das BMF einbringt. periode: EinerWoche | ZweiWochen | EinemMonat … */
export async function importNew({ periode = "ZweiWochen" } = {}) {
  const q = await db();
  const out = { neu: 0, gesehen: 0, fehler: [] };
  const abfragen = [
    { "Teil.SucheInTeil1": "true", "Kundmachung.Periode": periode },
    { EinbringendeStelle: "BMF (Bundesministerium für Finanzen)", "Kundmachung.Periode": periode },
  ];
  for (const params of abfragen) {
    try {
      for (let n = 1, seen = 0; n <= 10; n++) {
        const { hits, docs } = await page(params, n);
        seen += docs.length;
        for (const d of docs) {
          out.gesehen++;
          const r = await q`insert into hz_bgbl(id, nummer, teil, typ, datum, titel, kurztitel, einbringer, url, html_url, pdf_url)
            values (${d.id}, ${d.nummer}, ${d.teil}, ${d.typ}, ${d.datum}, ${d.titel}, ${d.kurztitel}, ${d.einbringer}, ${d.url}, ${d.html_url}, ${d.pdf_url})
            on conflict (id) do nothing returning id`;
          if (r.length) out.neu++;
        }
        if (!docs.length || seen >= hits) break;
      }
    } catch (e) { out.fehler.push(String(e.message || e)); }
  }
  return out;
}

export async function listAll({ days = 400 } = {}) {
  const q = await db();
  const rows = await q`select id, nummer, teil, typ, datum, titel, kurztitel, kategorie, relevanz, schlagzeile, kurz, stichworte, status, gelesen
    from hz_bgbl where imported > now() - make_interval(days => ${days}) order by datum desc nulls last, nummer desc limit 1000`;
  const [st] = await q`select count(*) filter (where status = 'neu')::int as offen, max(imported) as zuletzt from hz_bgbl`;
  return { rows, kategorien: KATEGORIEN, ...st };
}

export async function news({ min = 4, days = 30, limit = 4 } = {}) {
  const q = await db();
  return q`select id, nummer, datum, kategorie, relevanz, schlagzeile, kurztitel, gelesen from hz_bgbl
    where status = 'ok' and relevanz >= ${min} and imported > now() - make_interval(days => ${days})
    order by gelesen asc, relevanz desc, datum desc nulls last limit ${limit}`;
}

export async function getOne(id) {
  const q = await db();
  const [r] = await q`select * from hz_bgbl where id = ${id}`;
  return r || null;
}

export async function markRead(id, v = true) {
  const q = await db();
  await q`update hz_bgbl set gelesen = ${v} where id = ${id}`;
}

// ---------- Übergabe an Claude ----------
export async function pendingForClaude({ limit = 8, chars = 15000 } = {}) {
  const q = await db();
  const [{ n }] = await q`select count(*)::int as n from hz_bgbl where status = 'neu'`;
  if (!limit) return { offen: n, items: [], kategorien: KATEGORIEN };
  const rows = await q`select id, nummer, teil, typ, datum, titel, kurztitel, einbringer, url, html_url from hz_bgbl
    where status = 'neu' order by datum desc nulls last limit ${limit}`;
  const items = await Promise.all(rows.map(async (r) => {
    let text = "", err = null;
    try { text = (await fullText(r.html_url)).slice(0, chars); } catch (e) { err = String(e.message || e); }
    const { html_url, ...rest } = r;
    return { ...rest, text, textFehler: err };
  }));
  return { offen: n, items, kategorien: KATEGORIEN };
}

/** Einordnung von Claude speichern. Nicht steuerlich relevante Kundmachungen bekommen relevanz 1 (bleiben im Archiv, ohne Zusammenfassung). */
export async function saveFromClaude({ items = [], skip = [] } = {}) {
  const q = await db();
  let ok = 0;
  for (const s of items.slice(0, 50)) {
    if (!s?.id) continue;
    const kat = KATEGORIEN.includes(s.kategorie) ? s.kategorie : "Sonstiges";
    const rel = Math.min(5, Math.max(1, Math.round(Number(s.relevanz) || 1)));
    const st = Array.isArray(s.stichworte) ? s.stichworte.join("; ") : String(s.stichworte || "");
    const r = await q`update hz_bgbl set status = 'ok', err = null, kategorie = ${kat}, relevanz = ${rel},
      schlagzeile = ${String(s.titel || s.schlagzeile || "").slice(0, 160)}, kurz = ${String(s.kurz || "").slice(0, 1000)},
      zusammenfassung = ${String(s.zusammenfassung || "").slice(0, 8000)}, stichworte = ${st.slice(0, 500)},
      inkraft = ${String(s.inkraft || "").slice(0, 300)}
      where id = ${String(s.id)} returning id`;
    ok += r.length;
  }
  for (const x of skip.slice(0, 50)) {
    const id = typeof x === "string" ? x : x?.id;
    if (!id) continue;
    await q`update hz_bgbl set status = 'fehler', err = ${String(x?.grund || "Von Claude übersprungen").slice(0, 300)} where id = ${id}`;
  }
  const [{ n }] = await q`select count(*)::int as n from hz_bgbl where status = 'neu'`;
  return { gespeichert: ok, offen: n };
}
