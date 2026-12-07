import { sql } from "@/lib/db";

// Feingoldgehalt (g) der Darphane-Münzen, 22 Karat (916,6 ‰)
export const COINS = [
  { key: "gram", name: "Gram Altın (24 K)", gross: 1, fine: 1 },
  { key: "ceyrek", name: "Çeyrek Altın", gross: 1.75, fine: 1.6042 },
  { key: "yarim", name: "Yarım Altın", gross: 3.5, fine: 3.2083 },
  { key: "tam", name: "Tam Altın", gross: 7.0, fine: 6.4166 },
];
export const OZ = 31.1034768;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Vienna" }).format(new Date());

let migrated = null;
export async function db() {
  const q = await sql();
  if (!migrated) migrated = q`create table if not exists hz_gold(
      day date primary key, usd_oz double precision not null, eur_usd double precision not null,
      eur_try double precision not null, fx_date text, created bigint not null)`.catch((e) => { migrated = null; throw e; });
  await migrated;
  return q;
}

async function goldUsd() {
  const r = await fetch("https://api.gold-api.com/price/XAU", { cache: "no-store", headers: { accept: "application/json" } });
  if (!r.ok) throw new Error("Goldpreis-Dienst antwortet mit " + r.status);
  const j = await r.json();
  const p = Number(j.price);
  if (!(p > 100)) throw new Error("Goldpreis ungültig");
  return p;
}

/** EZB-Referenzkurse (EUR→USD, EUR→TRY); Fallback: Frankfurter (ebenfalls EZB-Daten). */
async function ecbRates() {
  try {
    const r = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", { cache: "no-store" });
    if (!r.ok) throw new Error("EZB " + r.status);
    const x = await r.text();
    const rate = (c) => Number((x.match(new RegExp(`currency=['"]${c}['"]\\s+rate=['"]([\\d.]+)`)) || [])[1]);
    const date = (x.match(/time=['"](\d{4}-\d{2}-\d{2})/) || [])[1] || null;
    const usd = rate("USD"), tr = rate("TRY");
    if (usd > 0 && tr > 0) return { usd, tr, date };
    throw new Error("EZB-Kurse unvollständig");
  } catch (e) {
    const r = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,TRY", { cache: "no-store" });
    if (!r.ok) throw e;
    const j = await r.json();
    if (!(j.rates?.USD > 0 && j.rates?.TRY > 0)) throw e;
    return { usd: j.rates.USD, tr: j.rates.TRY, date: j.date || null };
  }
}

/** Holt aktuelle Kurse und speichert/überschreibt den heutigen Tag. */
export async function refreshGold() {
  const [usdOz, fx] = await Promise.all([goldUsd(), ecbRates()]);
  const q = await db();
  const day = today();
  await q`insert into hz_gold(day, usd_oz, eur_usd, eur_try, fx_date, created)
    values (${day}, ${usdOz}, ${fx.usd}, ${fx.tr}, ${fx.date}, ${Date.now()})
    on conflict (day) do update set usd_oz = excluded.usd_oz, eur_usd = excluded.eur_usd,
      eur_try = excluded.eur_try, fx_date = excluded.fx_date, created = excluded.created`;
  return { day, usd_oz: usdOz, eur_usd: fx.usd, eur_try: fx.tr, fx_date: fx.date };
}

export async function goldState({ ensureToday = true } = {}) {
  const q = await db();
  let rows = await q`select to_char(day,'YYYY-MM-DD') as day, usd_oz, eur_usd, eur_try, fx_date, created
    from hz_gold order by day desc limit 400`;
  let warn = null;
  if (ensureToday && rows[0]?.day !== today()) {
    try { await refreshGold(); rows = await q`select to_char(day,'YYYY-MM-DD') as day, usd_oz, eur_usd, eur_try, fx_date, created
      from hz_gold order by day desc limit 400`; }
    catch (e) { warn = String(e.message || e); }
  }
  const s = await q`select value from hz_settings where key = 'gold_aufschlag'`;
  const aufschlag = s[0] ? Number(s[0].value) : 4;
  return { rows: rows.reverse(), aufschlag, coins: COINS, oz: OZ, warn };
}

export async function setAufschlag(p) {
  const n = Math.max(0, Math.min(50, Number(p) || 0));
  const q = await db();
  await q`insert into hz_settings(key, value) values ('gold_aufschlag', ${String(n)})
    on conflict (key) do update set value = excluded.value`;
  return n;
}
