"use client";
import { useEffect, useState } from "react";
import { sichtbareGruppen, gruppeVon, UNTEN, EINSTELLUNGEN, seiteErlaubt } from "@/lib/hauptnav";
import "./hauptnav.css";

const MEHR = "M5 12h.01M12 12h.01M19 12h.01";
function Ico({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * Neue Ansicht: gemeinsame Navigation für Büro und Kanzlei.
 * teil="top": Hauptpunkte in der Kopfzeile (Computer). teil="unter": Unterseiten des aktiven Hauptpunkts.
 * teil="bot": Handy unten (Heute, Mandanten, Kalender, Mail, Mehr).
 * hier = Bereich dieser Seite ("buero" | "kanzlei"), aktiv = Schlüssel der offenen Seite,
 * intern(key) = Seitenwechsel ohne Neuladen innerhalb desselben Bereichs.
 * basis = Adresse von Büro und Kanzlei, wenn die Navigation in der Datenbank-App steht (relative Links davor).
 */
export default function Hauptnav({ teil, nav, hier, aktiv, intern, basis = "" }) {
  const gruppen = sichtbareGruppen(nav);
  const ag = gruppeVon(hier, aktiv);
  const [mehr, setMehr] = useState(false);
  useEffect(() => { setMehr(false); }, [aktiv]);
  // Datenbank (eigene App): eigene Adresse mitgeben, damit „Büro“ und „Kanzlei“ dort hierher zurückführen
  const [von, setVon] = useState("");
  useEffect(() => { setVon(location.origin); }, []);

  const link = (s) => ({
    href: s.bereich === hier ? s.href.replace(/^https?:\/\/[^/]+/, "")
      : s.bereich === "datenbank" && von ? s.href + "?von=" + encodeURIComponent(von)
      : s.href.startsWith("/") ? basis + s.href : s.href,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      setMehr(false);
      if (s.bereich === hier && intern) { e.preventDefault(); intern(s.key); }
    },
  });
  const istAktiv = (s) => s.bereich === hier && s.key === aktiv;

  if (teil === "top") {
    return (
      <nav className="top">
        {gruppen.map((g) => <a key={g.key} {...link(g.seiten[0])} className={ag === g.key ? "on" : ""}>{g.titel}</a>)}
      </nav>
    );
  }

  if (teil === "unter") {
    const g = gruppen.find((x) => x.key === ag);
    if (!g || g.seiten.length < 2) return null;
    return (
      <nav className="hn-unter wrap" aria-label={g.titel}>
        {g.seiten.map((s) => <a key={s.href} {...link(s)} className={"chip" + (istAktiv(s) ? " on" : "")}>{s.titel}</a>)}
      </nav>
    );
  }

  // Handy unten
  const unten = gruppen.filter((g) => UNTEN.includes(g.key));
  const rest = gruppen.filter((g) => !UNTEN.includes(g.key));
  const einst = EINSTELLUNGEN.filter((s) => seiteErlaubt(nav, s));
  const mehrAktiv = rest.some((g) => g.key === ag) || aktiv === "einstellungen";
  return (
    <>
      <nav className="bot hn-bot">
        {unten.map((g) => <a key={g.key} {...link(g.seiten[0])} className={ag === g.key && !mehr ? "on" : ""}><Ico d={g.icon} /><span>{g.titel}</span></a>)}
        {(rest.length > 0 || einst.length > 0) && (
          <a href="#" className={mehr || mehrAktiv ? "on" : ""} aria-expanded={mehr} onClick={(e) => { e.preventDefault(); setMehr((m) => !m); }}>
            <Ico d={MEHR} /><span>Mehr</span>
          </a>
        )}
      </nav>
      {mehr && (
        <div className="hn-mehr" role="dialog" aria-label="Mehr" onClick={(e) => { if (e.target === e.currentTarget) setMehr(false); }}>
          <div className="hn-mehr-box">
            {rest.map((g) => (
              <div key={g.key}>
                <h3>{g.titel}</h3>
                <div className="hn-mehr-l">{g.seiten.map((s) => <a key={s.href} {...link(s)} className={istAktiv(s) ? "on" : ""}>{s.titel}</a>)}</div>
              </div>
            ))}
            {einst.length > 0 && (
              <div>
                <h3>Einstellungen</h3>
                <div className="hn-mehr-l">{einst.map((s) => <a key={s.href} {...link(s)} className={istAktiv(s) ? "on" : ""}>{s.titel}</a>)}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
