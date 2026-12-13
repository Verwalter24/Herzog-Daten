"use client";
import { useMemo, useRef, useState } from "react";
import { erlaubt, sprungTreffer } from "../lib/sprung";

/** Suchfeld in der Kopfzeile: Seite oder Reiter eintippen und direkt hinspringen (Logik in lib/sprung.js). */

/** basis: Adresse von Büro und Kanzlei, wenn das Suchfeld in Herzog Daten (Datenbank) steht. */
export default function Sprung({ zugang, hier, intern, basis = "" }) {
  const [text, setText] = useState("");
  const [aktiv, setAktiv] = useState(0);
  const [offen, setOffen] = useState(false);
  const ref = useRef(null);
  const seiten = useMemo(() => erlaubt(zugang), [zugang]);
  const treffer = useMemo(() => sprungTreffer(text, seiten), [text, seiten]);

  const geh = (s) => {
    setText(""); setOffen(false); ref.current?.blur();
    if (s.bereich === hier && intern) intern(s.key);
    else location.assign(s.href.startsWith("/") ? basis + s.href : s.href);
  };
  const taste = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((a) => Math.min(a + 1, treffer.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && treffer[aktiv]) { e.preventDefault(); geh(treffer[aktiv]); }
    else if (e.key === "Escape") { setText(""); setOffen(false); }
  };

  return (
    <div className="sprung" role="search">
      <input ref={ref} type="search" placeholder="Springen zu …" aria-label="Seite suchen und hinspringen" value={text}
        role="combobox" aria-expanded={offen && treffer.length > 0} aria-controls="sprung-liste" aria-autocomplete="list"
        aria-activedescendant={offen && treffer[aktiv] ? "sprung-" + aktiv : undefined}
        onChange={(e) => { setText(e.target.value); setAktiv(0); setOffen(true); }} onKeyDown={taste}
        onFocus={() => setOffen(true)} onBlur={() => setTimeout(() => setOffen(false), 150)} />
      {offen && text.trim() && (
        <ul id="sprung-liste" className="sprung-liste" role="listbox">
          {treffer.length ? treffer.map((s, i) => (
            <li key={s.href} id={"sprung-" + i} role="option" aria-selected={i === aktiv} className={i === aktiv ? "on" : ""}
              onMouseDown={(e) => { e.preventDefault(); geh(s); }} onMouseEnter={() => setAktiv(i)}>
              <b>{s.titel}</b><span>{s.wo}</span>
            </li>
          )) : <li className="leer">Keine Seite gefunden</li>}
        </ul>
      )}
    </div>
  );
}
