"use client";
import { useEffect, useRef, useState } from "react";
import { PROJECTS, GROUPS } from "./projects";
import Icon from "./icons";
import "./datenbank.css";

const known = (k) => PROJECTS.some((p) => p.key === k);
const fromPath = () => {
  const [, , sub = "", id = ""] = location.pathname.split("/");
  return { sub: known(sub) ? sub : "", id: decodeURIComponent(id) };
};

/** Eigene Oberfläche der Datenbank: Kopfzeile, Seitenmenü (am Handy als Ausklappmenü), Übersicht und das gewählte Unterprojekt. */
export default function Shell({ sub, id, appName, homeUrl }) {
  const [cur, setCur] = useState(known(sub) ? sub : "");
  const [openId, setOpenId] = useState(id);
  const [menu, setMenu] = useState(false);
  const [stand, setStandText] = useState("");
  const menuRef = useRef(null);

  useEffect(() => {
    if (sub && !known(sub)) history.replaceState(null, "", "/datenbank");
    const on = () => { const p = fromPath(); window.__dbStand = ""; setStandText(""); setCur(p.sub); setOpenId(p.id); setMenu(false); };
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);

  // „Daten vom …“: meldet der jeweilige Bereich (stand.js)
  useEffect(() => {
    const on = (e) => setStandText(e.detail || "");
    window.addEventListener("db-stand", on);
    setStandText(window.__dbStand || ""); // falls der Bereich schon vorher gemeldet hat
    return () => window.removeEventListener("db-stand", on);
  }, []);

  // Ausklappmenü am Handy: schließt bei Klick daneben und mit Esc
  useEffect(() => {
    if (!menu) return;
    const off = (e) => { if (!menuRef.current?.contains(e.target)) setMenu(false); };
    const esc = (e) => e.key === "Escape" && setMenu(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [menu]);

  const pick = (k) => {
    setMenu(false);
    if (k === cur) return;
    history.pushState(null, "", "/datenbank" + (k ? "/" + k : ""));
    window.__dbStand = ""; setStandText("");
    setCur(k); setOpenId("");
    window.scrollTo(0, 0);
  };
  const link = (k) => ({
    href: "/datenbank" + (k ? "/" + k : ""),
    onClick: (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); pick(k); },
  });

  const p = PROJECTS.find((x) => x.key === cur);
  const C = p?.Component;

  const nav = (
    <>
      <a {...link("")} className={"db-nav-a" + (!cur ? " on" : "")} aria-current={!cur ? "page" : undefined}>
        <Icon name="uebersicht" size={18} /><span>Übersicht</span>
      </a>
      {GROUPS.map((g) => {
        const items = PROJECTS.filter((x) => x.group === g);
        if (!items.length) return null;
        return (
          <div key={g} className="db-group">
            <div className="db-group-t">{g}</div>
            {items.map((x) => (
              <a key={x.key} {...link(x.key)} className={"db-nav-a" + (x.key === cur ? " on" : "")} aria-current={x.key === cur ? "page" : undefined}>
                <Icon name={x.key} size={18} /><span>{x.title}</span>
              </a>
            ))}
          </div>
        );
      })}
    </>
  );

  return (
    <div className="db-shell">
      <header className="db-head">
        <div className="db-head-in">
          {/* Computer: immer zurück zur App (Übersicht steht in der Seitenleiste) · Handy: in Unterseiten zurück zur Übersicht */}
          {homeUrl && (
            <a className={"db-back db-back-home" + (cur ? " has-up" : "")} href={homeUrl} title="Zur Kanzlei">
              <Icon name="zurueck" size={18} /><span>Kanzlei</span>
            </a>
          )}
          {cur && (
            <a className="db-back db-back-up" {...link("")} title="Zur Übersicht der Datenbank">
              <Icon name="zurueck" size={18} /><span>Übersicht</span>
            </a>
          )}
          <div className="db-title"><Icon name="datenbank" size={20} /><span>Datenbank</span></div>
          {/* nur am Handy: Bereich wechseln */}
          <div className="db-switch" ref={menuRef}>
            <button type="button" className="db-switch-b" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu(!menu)}>
              <Icon name={cur || "uebersicht"} size={18} />
              <span>{p ? p.short || p.title : "Übersicht"}</span>
              <Icon name="auf" size={16} className={menu ? "rot" : ""} />
            </button>
            {menu && <nav className="db-pop" aria-label="Bereiche der Datenbank">{nav}</nav>}
          </div>
        </div>
      </header>
      <div className="db-body">
        <nav className="db-menu" aria-label="Bereiche der Datenbank">{nav}</nav>
        <main className="db-main">
          {p ? (
            <>
              <div className="db-pagehead">
                <span className="db-badge"><Icon name={p.key} size={22} /></span>
                <div>
                  <div className="db-crumb">{p.group}</div>
                  <h1>{p.title}</h1>
                </div>
                <Datum stand={stand} />
              </div>
              {p.desc && <p className="db-desc">{p.desc}</p>}
              <C key={p.key} openId={openId} />
            </>
          ) : <Uebersicht link={link} />}
        </main>
      </div>
    </div>
  );
}

const heute = () => new Date().toLocaleDateString("de-AT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Rechts im Seitenkopf: heutiges Datum und – wo vorhanden – von wann die Daten sind. */
function Datum({ stand }) {
  const [h, setH] = useState("");
  useEffect(() => { setH(heute()); }, []);
  if (!h) return null;
  return (
    <div className="db-datum">
      <span className="db-datum-h"><Icon name="fristen" size={14} />Heute: {h}</span>
      {stand && <span className="db-datum-s">{stand}</span>}
    </div>
  );
}

const dm = (s) => `${s.slice(8)}.${s.slice(5, 7)}.`;

/** Startseite der Datenbank: alle Bereiche als Kacheln, gruppiert. */
function Uebersicht({ link }) {
  const hint = {};

  return (
    <>
      <div className="db-pagehead">
        <span className="db-badge"><Icon name="datenbank" size={22} /></span>
        <div><div className="db-crumb">Datenbank</div><h1>Übersicht</h1></div>
        <Datum />
      </div>
      <p className="db-desc">Entscheidungen, Gesetze, Werte und Kurse an einem Ort.</p>
      {GROUPS.map((g) => {
        const items = PROJECTS.filter((x) => x.group === g);
        if (!items.length) return null;
        return (
          <section key={g} className="db-sec">
            <h2 className="db-sec-t">{g}</h2>
            <div className="db-tiles">
              {items.map((x) => (
                <a key={x.key} {...link(x.key)} className="db-tile">
                  <span className="db-badge sm"><Icon name={x.key} size={20} /></span>
                  <span className="db-tile-b">
                    <b>{x.title}</b>
                    {x.desc && <span className="db-tile-d">{x.desc}</span>}
                    {hint[x.key] && <span className="db-tile-h">{hint[x.key].map((h) => <span key={h}>{h}</span>)}</span>}
                  </span>
                  <Icon name="weiter" size={18} className="db-tile-go" />
                </a>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
