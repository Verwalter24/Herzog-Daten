/**
 * ZENTRALE STELLE FÜR DEN APP-NAMEN
 * ---------------------------------
 * DEFAULT_NAME gilt, solange in den Einstellungen (Tabelle hz_settings, Schlüssel "daten_app_name")
 * kein anderer Name gespeichert ist. Ändern lässt sich der Name im Reiter Datenbank → Einstellungen
 * oder per POST /api/brand { name }. Logo, Titel, App-Symbol, Homescreen-Name und der
 * Chat-Assistent übernehmen den Namen automatisch.
 */
import { sql } from "@/lib/db";

export const DEFAULT_NAME = "Herzog Daten";
/** Frühere Namen, die im Altcode noch fest stehen und ersetzt werden. */
export const OLD_NAMES = ["Herzog"];

let cache = { name: null, at: 0 };

export const cleanName = (n) => String(n || "").replace(/[<>"`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);

export async function getName() {
  if (cache.name && Date.now() - cache.at < 30_000) return cache.name;
  let name = DEFAULT_NAME;
  try {
    const q = await sql();
    const r = await q`select value from hz_settings where key = 'daten_app_name'`;
    if (r[0]?.value) name = cleanName(r[0].value) || DEFAULT_NAME;
  } catch { /* Datenbank nicht erreichbar → Standardname */ }
  cache = { name, at: Date.now() };
  return name;
}

export async function setName(n) {
  const name = cleanName(n);
  if (!name) throw new Error("Name darf nicht leer sein");
  const q = await sql();
  await q`insert into hz_settings(key, value) values ('daten_app_name', ${name})
    on conflict (key) do update set value = excluded.value`;
  cache = { name, at: Date.now() };
  return name;
}

/** Ergänzt Systemanweisungen an das Sprachmodell um den aktuellen Namen. */
export function brandPrompt(text, name) {
  let t = String(text);
  for (const old of OLD_NAMES) t = t.replace(new RegExp(old, "g"), name).replace(new RegExp(old.toUpperCase(), "g"), name.toUpperCase());
  const note = `Dein Name ist ${name}. Stell dich immer als ${name} vor und nenne dich nie anders. ` +
    `Möchte der Nutzer deinen Namen ändern, sag ihm, dass das im Reiter Datenbank unter Einstellungen geht.`;
  return t.includes(note) ? t : t + "\n\n" + note;
}

/**
 * GEWÄHLTES DESIGN (Look) – herzog = Vezir-Look, ftax = F-Tax-Look, datenbank = Datenbank-Look.
 * Wird in hz_settings (Schlüssel "daten_design") gespeichert, damit es auf allen Geräten gilt.
 * Die Altseite (herzog.jsx) kennt nur die ersten beiden; NavExtra ergänzt den dritten.
 */
export const DESIGNS = ["herzog", "ftax", "datenbank"];

export async function getDesign() {
  try {
    const q = await sql();
    const r = await q`select value from hz_settings where key = 'daten_design'`;
    return DESIGNS.includes(r[0]?.value) ? r[0].value : null;
  } catch { return null; }
}

export async function setDesign(d) {
  if (!DESIGNS.includes(d)) throw new Error("Unbekanntes Design");
  const q = await sql();
  await q`insert into hz_settings(key, value) values ('daten_design', ${d})
    on conflict (key) do update set value = excluded.value`;
  return d;
}
