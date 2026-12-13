import { DATEN_URL } from "../app/bereiche.js";

/**
 * Suchfeld in der Kopfzeile: Seite oder Reiter eintippen (z. B. „Honorare“) und direkt hinspringen – auch in einen
 * anderen Bereich. Gesucht wird in Titel und Stichwörtern; Tippfehler und Wortendungen („honorarisch“) werden toleriert.
 */
const SEITEN = [
  { bereich: "buero", key: "start", titel: "Start", wo: "Büro", href: "/#start", such: "startseite heute übersicht" },
  { bereich: "buero", key: "kalender", titel: "Kalender", wo: "Büro", href: "/#kalender", such: "termine termin woche" },
  { bereich: "buero", key: "aufgaben", titel: "Aufgaben", wo: "Büro", href: "/#aufgaben", such: "todo to-do erledigen geburtstage wiederkehrend" },
  { bereich: "buero", key: "zeit", titel: "Zeiterfassung", wo: "Büro", href: "/#zeit", such: "zeit stunden arbeitszeit" },
  { bereich: "buero", key: "mail", titel: "Mail", wo: "Büro", href: "/#mail", such: "e-mail email posteingang outlook" },
  { bereich: "buero", key: "assistent", titel: "Assistent", wo: "Büro", href: "/#assistent", such: "chat ki fragen" },
  { bereich: "buero", key: "honorare", titel: "Honorare", wo: "Büro", href: "/#honorare", such: "honorarnoten rechnungen pauschalen klienten mahnungen indexierung vpi" },
  { bereich: "buero", key: "liquiplan", titel: "Liquiplan", wo: "Büro", href: "/#liquiplan", such: "liquiditätsplan liquidität planung szenarien kontostand cashflow" },
  { bereich: "buero", key: "einstellungen", admin: true, titel: "Einstellungen", wo: "Büro", href: "/#einstellungen", such: "konten erscheinungsbild kosten" },
  { bereich: "kanzlei", key: "", titel: "Übersicht", wo: "Kanzlei", href: "/datenbank", such: "kanzlei start" },
  { bereich: "kanzlei", key: "mandanten", titel: "Mandanten", wo: "Kanzlei", href: "/datenbank/mandanten", such: "klienten kunden stammdaten neuer mandant bmd" },
  { bereich: "kanzlei", key: "dokumente", titel: "Dokumente", wo: "Kanzlei", href: "/datenbank/dokumente", such: "unterlagen portal portalzugänge belege ablage" },
  { bereich: "kanzlei", key: "fristen", titel: "Fristenkalender", wo: "Kanzlei", href: "/datenbank/fristen", such: "fristen uva jahresabschluss vorauszahlung wiereg" },
  { bereich: "kanzlei", key: "databox", titel: "FinanzOnline DataBox", wo: "Kanzlei", href: "/datenbank/databox", such: "databox finanzonline bescheide ersuchen bumi buchungsmitteilung" },
  { bereich: "kanzlei", key: "leistungen", recht: "honorare", titel: "Leistungen & Honorarnoten", wo: "Kanzlei", href: "/datenbank/leistungen", such: "leistungserfassung honorarnoten" },
  { bereich: "kanzlei", key: "vorlagen", titel: "Vorlagen", wo: "Kanzlei", href: "/datenbank/vorlagen", such: "muster briefe angebot" },
  { bereich: "kanzlei", key: "einstellungen", admin: true, titel: "Einstellungen", wo: "Kanzlei", href: "/datenbank/einstellungen", such: "sicherung zugriffsprotokoll benutzer berechtigungen" },
  { bereich: "datenbank", key: "", titel: "Datenbank", wo: "Datenbank", href: DATEN_URL + "/datenbank", such: "herzog daten" },
  { bereich: "datenbank", key: "judikatur", titel: "Judikatur", wo: "Datenbank", href: DATEN_URL + "/datenbank/judikatur", such: "urteile entscheidungen vwgh bfg" },
  { bereich: "datenbank", key: "gesetze", titel: "Gesetze", wo: "Datenbank", href: DATEN_URL + "/datenbank/gesetze", such: "ris estg ustg bao" },
  { bereich: "datenbank", key: "werte", titel: "Werte", wo: "Datenbank", href: DATEN_URL + "/datenbank/werte", such: "kurse zinsen index sachbezug" },
  { bereich: "datenbank", key: "gold", titel: "Gold", wo: "Datenbank", href: DATEN_URL + "/datenbank/gold", such: "goldpreis edelmetall" },
];

const norm = (s) => String(s || "").toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z0-9 ]+/g, " ");

/** Wie gut passt die Eingabe zu einem Wort? 0 = gar nicht. Ganzer Anfang > Teil > gemeinsamer Wortanfang (≥ 5 Zeichen). */
function wortPunkte(q, w) {
  if (w.startsWith(q)) return 3;
  if (w.includes(q)) return 2;
  let i = 0;
  while (i < q.length && i < w.length && q[i] === w[i]) i++;
  return i >= 5 ? 1 : 0;
}

export function sprungTreffer(text, seiten) {
  const qs = norm(text).split(" ").filter(Boolean);
  if (!qs.length) return [];
  return seiten.map((s) => {
    const titel = norm(s.titel).split(" ").filter(Boolean), such = norm(`${s.such} ${s.wo}`).split(" ").filter(Boolean);
    let p = 0;
    for (const q of qs) {
      const t = Math.max(0, ...titel.map((w) => wortPunkte(q, w))) * 2, x = Math.max(0, ...such.map((w) => wortPunkte(q, w)));
      if (!t && !x) return null;
      p += Math.max(t, x);
    }
    return { ...s, p };
  }).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, 8);
}

/** Erlaubte Seiten laut Berechtigung (geprüft wird zusätzlich am Server). */
export function erlaubt(zugang) {
  const z = zugang || { admin: true, reiter: [], bereiche: ["buero", "kanzlei", "datenbank"] };
  return SEITEN.filter((s) => {
    if (z.bereiche && !z.bereiche.includes(s.bereich)) return false;
    if (z.admin) return true;
    if (s.admin) return false;
    if (s.bereich === "datenbank" || !s.key) return true;
    return (z.reiter || []).includes(s.recht || s.key);
  });
}

