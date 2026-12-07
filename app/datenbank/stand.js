/** Meldet der Kopfzeile der Datenbank, von wann die angezeigten Daten sind (z. B. „Kurse vom 05.12.2026“). */
export const setStand = (text) => {
  if (typeof window === "undefined") return;
  window.__dbStand = text || "";
  window.dispatchEvent(new CustomEvent("db-stand", { detail: text || "" }));
};
export const dmy = (s) => (s ? String(s).slice(0, 10).split("-").reverse().join(".") : "");
