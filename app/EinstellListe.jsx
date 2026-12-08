"use client";

/** Zahnrad-Symbol, gleich in Büro, Kanzlei und Datenbank. */
export const ZAHNRAD = "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z";

const Pfeil = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/**
 * Einstellungen als Liste untereinander; jeder Punkt öffnet seine eigene Seite („weiter“), oben geht es zurück.
 * punkte: [{ key, titel, info?, inhalt }], offen: key des geöffneten Punkts, oeffnen(key | "").
 */
export default function EinstellListe({ punkte, offen, oeffnen, kopf = null }) {
  const p = punkte.find((x) => x.key === offen);
  if (p) return (
    <div className="stack ein-seite">
      <button type="button" className="ein-zurueck" onClick={() => oeffnen("")}><Pfeil d="M15 18l-6-6 6-6" /> Einstellungen</button>
      {p.inhalt}
    </div>
  );
  return (
    <div className="stack">
      {kopf}
      <ul className="card ein-liste">
        {punkte.map((x) => (
          <li key={x.key}>
            <button type="button" onClick={() => oeffnen(x.key)}>
              <span className="ein-t"><b>{x.titel}</b>{x.info ? <small>{x.info}</small> : null}</span>
              <Pfeil d="M9 6l6 6-6 6" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
