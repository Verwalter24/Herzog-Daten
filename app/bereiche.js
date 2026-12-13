/** Bereiche der App, wählbar oben neben dem Look: Büro (Startseite), Kanzlei (/datenbank) und Datenbank (eigene App Herzog Daten). */
export const DATEN_URL = "https://herzog-daten.vercel.app";
export const BEREICHE = [
  { key: "buero", label: "Büro", href: "/" },
  { key: "kanzlei", label: "Kanzlei", href: "/datenbank" },
  { key: "datenbank", label: "Datenbank", href: DATEN_URL + "/datenbank" },
];
