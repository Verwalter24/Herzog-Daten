/**
 * Gewähltes Design (Look) der App – eine Stelle für alle Seiten.
 * herzog = <App-Name>-Look, ftax = F-Tax-Look, datenbank = Datenbank-Look.
 * Gespeichert in hz_settings (über /api/brand, gilt auf allen Geräten) und zusätzlich in localStorage "hz_design".
 */
export const DESIGNS = ["herzog", "ftax", "datenbank"];
export const lookLabel = (d, appName) => (d === "ftax" ? "F-Tax-Look" : d === "datenbank" ? "Datenbank-Look" : `${appName || "Vezir"}-Look`);

/** Läuft als kleines Skript im <head> vor dem ersten Zeichnen. */
export const LOOK_SCRIPT = `(function(){try{var D=["herzog","ftax","datenbank"],h=document.documentElement,d=h.getAttribute("data-design-pref");
if(D.indexOf(d)<0)d=JSON.parse(localStorage.getItem("hz_design")||"null");
if(D.indexOf(d)<0){var l=JSON.parse(localStorage.getItem("hz_look")||"null");d=l&&l.theme}
if(D.indexOf(d)<0)d="herzog";h.setAttribute("data-design",d)}catch(e){}})();`;

export function wantedLook() {
  const h = document.documentElement;
  let d = h.getAttribute("data-design-pref"); // vom Server – gilt auf allen Geräten
  if (!DESIGNS.includes(d)) { try { d = JSON.parse(localStorage.getItem("hz_design") || "null"); } catch {} }
  if (!DESIGNS.includes(d)) { try { d = JSON.parse(localStorage.getItem("hz_look") || "null")?.theme; } catch {} }
  return DESIGNS.includes(d) ? d : "herzog";
}

export function chooseLook(d, { save = true } = {}) {
  if (!DESIGNS.includes(d)) return;
  try {
    localStorage.setItem("hz_design", JSON.stringify(d));
    // auch im alten Speicher der Startseite nachziehen, damit beide dasselbe zeigen
    const l = JSON.parse(localStorage.getItem("hz_look") || "null") || { avatar: "kern" };
    localStorage.setItem("hz_look", JSON.stringify({ ...l, theme: d }));
  } catch {}
  document.documentElement.setAttribute("data-design-pref", d);
  document.documentElement.setAttribute("data-design", d);
  if (save) fetch("/api/brand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ design: d }) }).catch(() => {});
}
