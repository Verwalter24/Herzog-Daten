"use client";

/** Zahnrad-Symbol, gleich in Büro, Kanzlei und Datenbank. */
export const ZAHNRAD = "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z";

/**
 * Einstellungen als Reiter nebeneinander (wie bei den Fristen); darunter die Einstellungen des gewählten Punkts.
 * punkte: [{ key, titel, inhalt }], offen: key des gewählten Punkts ("" = erster), oeffnen(key).
 */
export default function EinstellListe({ punkte, offen, oeffnen }) {
  const p = punkte.find((x) => x.key === offen) || punkte[0];
  return (
    <div className="stack ein-seite">
      <div className="chips ein-reiter" role="tablist" aria-label="Einstellungen">
        {punkte.map((x) => (
          <button key={x.key} type="button" role="tab" aria-selected={x.key === p.key} className={"chip" + (x.key === p.key ? " on" : "")} onClick={() => oeffnen(x.key)}>{x.titel}</button>
        ))}
      </div>
      <div role="tabpanel" aria-label={p.titel}>{p.inhalt}</div>
    </div>
  );
}
