import { DATEN_URL } from "../app/bereiche.js";

/**
 * Neue Ansicht: eine gemeinsame Navigation über Büro, Kanzlei und Datenbank.
 * Hauptpunkte Heute, Mandanten, Kalender, Mail, Finanzen, Wissen; darunter die bisherigen Seiten unverändert.
 * Jede bisherige Seite kommt genau einmal vor (geprüft in tests/hauptnav.test.mjs), damit nichts verloren geht.
 * recht = "bereich.reiter" laut lib/rechte-regeln.js; admin = nur Inhaber; ohne recht und admin = jeder mit Zugang zum Bereich.
 */
export const GRUPPEN = [
  {
    key: "heute", titel: "Heute", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
    seiten: [
      { bereich: "buero", key: "start", titel: "Heute", href: "/#start", recht: "buero.start" },
      { bereich: "buero", key: "aufgaben", titel: "Aufgaben", href: "/#aufgaben", recht: "buero.aufgaben" },
      { bereich: "kanzlei", key: "", titel: "Kanzlei-Überblick", href: "/datenbank", recht: "kanzlei" },
    ],
  },
  {
    key: "mandanten", titel: "Mandanten", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2 .7 3 2.8 3 6",
    seiten: [
      { bereich: "kanzlei", key: "mandanten", titel: "Mandanten", href: "/datenbank/mandanten", recht: "kanzlei.mandanten" },
      { bereich: "kanzlei", key: "dokumente", titel: "Dokumente", href: "/datenbank/dokumente", recht: "kanzlei.dokumente" },
      { bereich: "kanzlei", key: "databox", titel: "DataBox", href: "/datenbank/databox", recht: "kanzlei.databox" },
      { bereich: "kanzlei", key: "fristen", titel: "Fristen", href: "/datenbank/fristen", recht: "kanzlei.fristen" },
    ],
  },
  {
    key: "kalender", titel: "Kalender", icon: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4",
    seiten: [{ bereich: "buero", key: "kalender", titel: "Kalender", href: "/#kalender", recht: "buero.kalender" }],
  },
  {
    key: "mail", titel: "Mail", icon: "M3 6h18v12H3zM3 7l9 6 9-6",
    seiten: [{ bereich: "buero", key: "mail", titel: "Mail", href: "/#mail", recht: "buero.mail" }],
  },
  {
    key: "finanzen", titel: "Finanzen", icon: "M4 20V4M4 20h16M7 15l4-4 3 3 6-6",
    seiten: [
      { bereich: "buero", key: "finanzen", titel: "Überblick", href: "/#finanzen", recht: "finanzen" },
      { bereich: "buero", key: "honorare", titel: "Honorare", href: "/#honorare", recht: "buero.honorare" },
      { bereich: "kanzlei", key: "leistungen", titel: "Leistungen", href: "/datenbank/leistungen", recht: "kanzlei.honorare" },
      { bereich: "buero", key: "zeit", titel: "Zeit", href: "/#zeit", recht: "buero.zeit" },
      { bereich: "buero", key: "liquiplan", titel: "Liquiplan", href: "/#liquiplan", recht: "buero.liquiplan" },
    ],
  },
  {
    key: "wissen", titel: "Wissen", icon: "M4.5 5.5c0-1.5 3.4-2.8 7.5-2.8s7.5 1.3 7.5 2.8-3.4 2.8-7.5 2.8-7.5-1.3-7.5-2.8zM4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8",
    seiten: [
      { bereich: "datenbank", key: "", titel: "Datenbank", href: DATEN_URL + "/datenbank", recht: "datenbank" },
      { bereich: "datenbank", key: "judikatur", titel: "Judikatur", href: DATEN_URL + "/datenbank/judikatur", recht: "datenbank" },
      { bereich: "datenbank", key: "gesetze", titel: "Gesetze", href: DATEN_URL + "/datenbank/gesetze", recht: "datenbank" },
      { bereich: "datenbank", key: "werte", titel: "Werte", href: DATEN_URL + "/datenbank/werte", recht: "datenbank" },
      { bereich: "datenbank", key: "gold", titel: "Gold", href: DATEN_URL + "/datenbank/gold", recht: "datenbank" },
      { bereich: "kanzlei", key: "vorlagen", titel: "Vorlagen", href: "/datenbank/vorlagen", recht: "kanzlei.vorlagen" },
      { bereich: "buero", key: "assistent", titel: "Assistent", href: "/#assistent", recht: "buero.assistent" },
    ],
  },
];

/** Einstellungen bleiben beim Zahnrad (nur Inhaber): Büro und Kanzlei haben je eigene. */
export const EINSTELLUNGEN = [
  { bereich: "buero", key: "einstellungen", titel: "Einstellungen Büro", href: "/#einstellungen", admin: true },
  { bereich: "kanzlei", key: "einstellungen", titel: "Einstellungen Kanzlei", href: "/datenbank/einstellungen", admin: true },
  { bereich: "datenbank", key: "einstellungen", titel: "Einstellungen Datenbank", href: DATEN_URL + "/datenbank/einstellungen", admin: true },
];

/** Finanzen › Überblick: sichtbar mit einem dieser Rechte. */
export const FINANZEN_RECHTE = ["buero.honorare", "buero.zeit", "buero.liquiplan"];

/** Am Handy unten: diese Hauptpunkte direkt, der Rest unter „Mehr“. */
export const UNTEN = ["heute", "mandanten", "kalender", "mail"];

/**
 * zugang = { admin, rechte: ["buero.start", …, "datenbank"] }.
 * Eine Seite ist sichtbar, wenn der Nutzer Inhaber ist oder ihr Recht hat; recht "kanzlei" = irgendein Kanzlei-Reiter.
 */
export function seiteErlaubt(zugang, s) {
  if (!zugang) return false;
  if (zugang.admin) return true;
  if (s.admin) return false;
  const r = zugang.rechte || [];
  if (s.recht === "kanzlei") return r.some((x) => x.startsWith("kanzlei."));
  if (s.recht === "finanzen") return FINANZEN_RECHTE.some((x) => r.includes(x));
  return r.includes(s.recht);
}

/** Gruppen mit den erlaubten Seiten; Gruppen ohne erlaubte Seite fallen weg. */
export function sichtbareGruppen(zugang) {
  return GRUPPEN.map((g) => ({ ...g, seiten: g.seiten.filter((s) => seiteErlaubt(zugang, s)) })).filter((g) => g.seiten.length);
}

/** Zu welcher Gruppe gehört die aktuelle Seite (bereich + key)? */
export function gruppeVon(bereich, key) {
  if (key === "einstellungen") return "";
  const g = GRUPPEN.find((x) => x.seiten.some((s) => s.bereich === bereich && s.key === key));
  return g ? g.key : "";
}
