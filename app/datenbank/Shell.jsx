"use client";
import { useEffect, useMemo, useState } from "react";
import { PROJECTS } from "./projects";
import { DESIGNS, lookLabel, wantedLook, chooseLook } from "../look";
import { WERTE, JAHRE } from "./werte-data";
import Icon from "./icons";
import Sprung from "../Sprung";
import Hauptnav from "../Hauptnav";
import "./datenbank.css";

const BEREICH = "datenbank";
/** Erlaubte Rücksprung-Adressen (?von=): Kanzlei und ihre Testversion. */
const HEIMAT = ["https://kanzlei.f-tax.at", "https://kanzlei1.f-tax.at"];
/** Von hier kommend gilt die neue Ansicht: gemeinsame Navigation, Judikatur ab Relevanz 4. */
const NEUE_ANSICHT = "https://kanzlei1.f-tax.at";
const TABS = PROJECTS.filter((p) => p.tab !== false);
const known = (k) => PROJECTS.some((p) => p.key === k);
const fromPath = () => {
  const [, , sub = "", id = ""] = location.pathname.split("/");
  return { sub: known(sub) ? sub : "", id: decodeURIComponent(id) };
};

/**
 * Bereich Datenbank – gleich aufgebaut wie Büro und Kanzlei in der Haupt-App: Kopfzeile mit Logo, Look, Bereich und Zahnrad,
 * Reiter oben (Computer) bzw. unten (Handy), erster Reiter „Übersicht“. Büro und Kanzlei liegen unter homeUrl (KANZLEI_URL).
 */
export default function Shell({ sub, id, appName, homeUrl }) {
  const [cur, setCur] = useState(known(sub) ? sub : "");
  const [openId, setOpenId] = useState(id);
  const [neu, setNeu] = useState(0);
  const [stand, setStandText] = useState("");
  const [design, setDesign] = useState("herzog");

  useEffect(() => {
    if (sub && !known(sub)) history.replaceState(null, "", "/datenbank");
    const on = () => { const p = fromPath(); window.__dbStand = ""; setStandText(""); setCur(p.sub); setOpenId(p.id); window.scrollTo(0, 0); };
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);

  useEffect(() => {
    const on = (e) => setStandText(e.detail || "");
    window.addEventListener("db-stand", on);
    setStandText(window.__dbStand || "");
    return () => window.removeEventListener("db-stand", on);
  }, []);

  useEffect(() => {
    const on = () => setDesign(wantedLook());
    on();
    const mo = new MutationObserver(on);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-design", "data-design-pref"] });
    return () => mo.disconnect();
  }, []);

  const pick = (k) => {
    const ziel = "/datenbank" + (k ? "/" + k : "");
    if (k === cur && location.pathname === ziel) { window.scrollTo(0, 0); return; }
    history.pushState(null, "", ziel);
    if (k === cur) setNeu((n) => n + 1); // z. B. Zahnrad auf einer Unterseite der Einstellungen: zurück zur Liste
    window.__dbStand = ""; setStandText("");
    setCur(k); setOpenId("");
    window.scrollTo(0, 0);
  };
  const link = (k, rest = "") => ({
    href: "/datenbank" + (k ? "/" + k : "") + (rest ? "/" + encodeURIComponent(rest) : ""),
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (rest) { history.pushState(null, "", "/datenbank/" + k + "/" + encodeURIComponent(rest)); window.__dbStand = ""; setStandText(""); setCur(k); setOpenId(rest); window.scrollTo(0, 0); }
      else pick(k);
    },
  });

  // Rücksprung: kommt man von der Testversion (?von=…), führen Büro und Kanzlei dorthin zurück – nur bekannte Adressen
  const [vonHier, setVonHier] = useState("");
  useEffect(() => {
    try {
      const v = new URLSearchParams(location.search).get("von");
      if (v && HEIMAT.includes(v)) sessionStorage.setItem("hz_heimat", v);
      const g = sessionStorage.getItem("hz_heimat");
      if (g && HEIMAT.includes(g)) setVonHier(g);
    } catch {}
  }, []);
  const home = (vonHier || homeUrl || "").replace(/\/$/, "");
  const neueAnsicht = vonHier === NEUE_ANSICHT;
  const NAV = { admin: true, rechte: [] }; // Datenbank: nur der Inhaber ist angemeldet
  const BEREICHE = [
    { key: "buero", label: "Büro", href: home + "/" },
    { key: "kanzlei", label: "Kanzlei", href: home + "/datenbank" },
    { key: "datenbank", label: "Datenbank", href: "/datenbank" },
  ].filter((b) => b.key === BEREICH || home);
  const wechsel = (k) => { const b = BEREICHE.find((x) => x.key === k); if (b && k !== BEREICH) location.assign(b.href); };

  const p = PROJECTS.find((x) => x.key === cur);
  const C = p?.Component;
  const tabs = [{ key: "", short: "Übersicht", title: "Übersicht" }, ...TABS];
  const name = appName || "Vezir";

  return (
    <div className="db-shell">
      <header>
        <div className="wrap hd">
          <a className="logo" {...(neueAnsicht ? { href: home + "/#start" } : link(""))} style={{ textDecoration: "none" }}><b>{name.charAt(0).toUpperCase()}</b>{name.toUpperCase()}</a>
          {neueAnsicht ? <Hauptnav teil="top" nav={NAV} hier="datenbank" aktiv={cur} intern={pick} basis={home} />
            : <nav className="top">{tabs.map((t) => <a key={t.key} {...link(t.key)} className={cur === t.key ? "on" : ""}>{t.short}</a>)}</nav>}
          <Sprung hier="datenbank" basis={home} zugang={{ admin: true, reiter: [], bereiche: BEREICHE.map((b) => b.key) }}
            intern={(k) => (k === "einstellungen" || PROJECTS.some((x) => x.key === k) || !k ? pick(k) : location.assign("/datenbank/" + k))} />
          <select aria-label="Design" value={design} onChange={(e) => { setDesign(e.target.value); chooseLook(e.target.value); }}
            style={{ width: "auto", maxWidth: 150, padding: "6px 8px", fontSize: 14 }}>
            {DESIGNS.map((d) => <option key={d} value={d}>{lookLabel(d, name)}</option>)}
          </select>
          {!neueAnsicht && <select aria-label="Bereich" value={BEREICH} onChange={(e) => wechsel(e.target.value)}
            style={{ width: "auto", maxWidth: 130, padding: "6px 8px", fontSize: 14 }}>
            {BEREICHE.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
          </select>}
          <a {...link("einstellungen")} className={"gear" + (cur === "einstellungen" ? " on" : "")} aria-label="Einstellungen">
            <Icon name="einstellungen" size={22} />
          </a>
        </div>
      </header>
      {neueAnsicht ? <>
        <Hauptnav teil="unter" nav={NAV} hier="datenbank" aktiv={cur} intern={pick} basis={home} />
        <Hauptnav teil="bot" nav={NAV} hier="datenbank" aktiv={cur} intern={pick} basis={home} />
      </> : <nav className="bot">{tabs.map((t) => <a key={t.key} {...link(t.key)} className={cur === t.key ? "on" : ""}><Icon name={t.key || "uebersicht"} size={22} /><span>{t.short}</span></a>)}</nav>}
      <main className="wrap">
        <section className="db-main">
          {p ? (
            <>
              <div className="db-kopf">
                <div className="db-kopf-t">
                  <h1>{p.title}</h1>
                  <Datum stand={stand} desc={p.desc} />
                </div>
                <div id="db-kopf-akt" className="db-kopf-akt" />
              </div>
              <C key={p.key + ":" + neu} openId={openId} neueAnsicht={neueAnsicht} />
            </>
          ) : <Uebersicht link={link} />}
        </section>
      </main>
    </div>
  );
}

const heute = () => new Date().toLocaleDateString("de-AT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function Datum({ stand, desc }) {
  const [h, setH] = useState("");
  useEffect(() => { setH(heute()); }, []);
  return (
    <p className="sub db-sub">
      {desc && <span>{desc}</span>}
      <span className="db-sub-d">{h}{stand ? " · " + stand : ""}</span>
    </p>
  );
}

const dm = (s) => (s ? `${String(s).slice(8, 10)}.${String(s).slice(5, 7)}.` : "");
const fmt = (n, d = 2) => Number(n).toLocaleString("de-AT", { minimumFractionDigits: d, maximumFractionDigits: d });
const get = (u) => fetch(u, { cache: "no-store" }).then((r) => r.json()).then((j) => { if (j.error) throw new Error(j.error); return j; });
const geaendert = (r) => { const i = JAHRE.length - 1; return r.w[i] != null && r.w[i] !== r.w[i - 1] && !/^unverändert/.test(r.w[i] || ""); };

/** Übersicht der Datenbank: Goldpreis, wichtige neue Entscheidungen und Gesetze, geänderte Werte. */
function Uebersicht({ link }) {
  const [gold, setGold] = useState(null);
  const [jud, setJud] = useState(null);
  const [bgbl, setBgbl] = useState(null);
  useEffect(() => {
    get("/api/gold").then(setGold).catch((e) => setGold({ error: e.message }));
    get("/api/judikatur?news=1").then((j) => setJud(j.news || [])).catch((e) => setJud({ error: e.message }));
    get("/api/bgbl?news=1").then((j) => setBgbl(j.news || [])).catch((e) => setBgbl({ error: e.message }));
  }, []);

  const g = useMemo(() => {
    const rows = gold?.rows || [];
    const last = rows[rows.length - 1], prev = rows[rows.length - 2];
    if (!last) return null;
    const eurG = (r) => r.usd_oz / r.eur_usd / gold.oz;
    const k = 1 + (Number(gold.aufschlag) || 0) / 100;
    const fine = (key) => gold.coins.find((c) => c.key === key)?.fine || 0;
    const gr = eurG(last);
    return { day: last.day, gr, chg: prev ? (gr / eurG(prev) - 1) * 100 : null, ceyrek: gr * fine("ceyrek") * k, tam: gr * fine("tam") * k };
  }, [gold]);
  const werte = useMemo(() => WERTE.flatMap((k) => k.rows.filter(geaendert).map((r) => ({ ...r, kat: k.kat }))), []);
  const jahr = JAHRE[JAHRE.length - 1];

  return (
    <>
      <h1>Datenbank</h1>
      <Datum />
      <div className="kpis">
        <a className="kpi" {...link("gold")}><div className="big sm">{g ? fmt(g.gr) + " €" : gold?.error ? "–" : "…"}</div><span>Gold je Gramm{g?.chg != null && <> · {g.chg >= 0 ? "▲" : "▼"} {fmt(Math.abs(g.chg))} %</>}</span></a>
        <a className="kpi" {...link("gold")}><div className="big sm">{g ? fmt(g.ceyrek) + " €" : "…"}</div><span>Çeyrek Altın</span></a>
        <a className="kpi" {...link("gold")}><div className="big sm">{g ? fmt(g.tam) + " €" : "…"}</div><span>Tam Altın{g ? " · " + dm(g.day) : ""}</span></a>
      </div>
      <div className="grid2">
        <Liste titel="Neue Entscheidungen" alle={link("judikatur")} d={jud} leer="Keine neuen wichtigen Entscheidungen."
          zeile={(r) => <a key={r.id} {...link("judikatur", r.id)} className="db-li"><b>{dm(r.datum)}</b><span>{r.titel || r.gz}<small>{r.gericht}{r.gz ? " · " + r.gz : ""}{r.kategorie ? " · " + r.kategorie : ""}</small></span>{!r.gelesen && <i>neu</i>}</a>} />
        <Liste titel="Bundesgesetzblatt" alle={link("gesetze")} d={bgbl} leer="Keine neuen steuerlich wichtigen Kundmachungen."
          zeile={(r) => <a key={r.id} {...link("gesetze", r.id)} className="db-li"><b>{dm(r.datum)}</b><span>{r.schlagzeile || r.kurztitel}<small>{r.nummer}{r.kategorie ? " · " + r.kategorie : ""}</small></span>{!r.gelesen && <i>neu</i>}</a>} />
      </div>
      <div className="card">
        <div className="db-card-h"><h2>Geändert {jahr}</h2><a {...link("werte")}>Alle Werte</a></div>
        {werte.length ? werte.slice(0, 6).map((r) => (
          <a key={r.kat + r.name} {...link("werte")} className="db-li db-li-w"><span>{r.name}<small>{r.kat}</small></span><i>{r.w[r.w.length - 2] || "–"} → <b>{r.w[r.w.length - 1]}</b></i></a>
        )) : <p className="empty">Keine Änderungen gegenüber dem Vorjahr.</p>}
        {werte.length > 6 && <p className="note">und {werte.length - 6} weitere</p>}
      </div>
    </>
  );
}

function Liste({ titel, alle, d, leer, zeile }) {
  return (
    <div className="card">
      <div className="db-card-h"><h2>{titel}</h2><a {...alle}>Alle</a></div>
      {!d ? <p className="empty">Lade …</p> : d.error ? <p className="warn">{d.error}</p> : d.length ? d.map(zeile) : <p className="empty">{leer}</p>}
    </div>
  );
}
