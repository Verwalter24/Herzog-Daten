"use client";
import { useEffect, useMemo, useState } from "react";
import { WERTE, JAHRE, STAND } from "./werte-data";
import Icon from "./icons";
import { setStand } from "./stand";

const host = (u) => new URL(u).hostname.replace(/^(www|ris)\./, "").replace(/\.gv\.at$/, ".gv.at");
const nb = (v) => String(v).replace(/ (%|€)/g, " $1"); // Zahl und Einheit nicht trennen
const pruefen = (r) => /bitte prüfen/.test(r.hinweis || "");
const hinweisOhnePruef = (r) => (r.hinweis || "").replace(/(\d{4}: )?bitte prüfen – nur indirekt belegt\s*/, "").replace(/^\(|\)$/g, "").trim();
const pruefJahr = (r) => ((r.hinweis || "").match(/(\d{4}): bitte prüfen/) || [])[1];

/** Unterprojekt „Werte & Tabellen“: jährlich wechselnde Steuer- und SV-Werte mit Quelle. */
export default function Werte() {
  const [qs, setQs] = useState("");
  const [kat, setKat] = useState("");
  const [nurNeu, setNurNeu] = useState(false);
  useEffect(() => { setStand("Werte mit Stand " + STAND); }, []);

  const neu = (r) => JAHRE.some((y, i) => i && r.w[i] !== r.w[i - 1] && !/^unverändert/.test(r.w[i] || ""));
  const list = useMemo(() => WERTE
    .filter((g) => !kat || g.kat === kat)
    .map((g) => ({ ...g, rows: g.rows.filter((r) =>
      (!qs || `${g.kat} ${r.name} ${r.hinweis || ""} ${r.w.join(" ")}`.toLowerCase().includes(qs.toLowerCase())) &&
      (!nurNeu || neu(r))) }))
    .filter((g) => g.rows.length), [qs, kat, nurNeu]);
  const anzahl = list.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div className="stack">
      <div className="card db-filter">
        <div className="db-tools">
          <input type="text" placeholder="Suchen, z. B. Kilometergeld, Geringfügigkeit, Familienbonus" value={qs} onChange={(e) => setQs(e.target.value)} aria-label="Werte durchsuchen" />
          <label className="db-check"><input type="checkbox" checked={nurNeu} onChange={(e) => setNurNeu(e.target.checked)} /> Nur geänderte</label>
        </div>
        <div className="chips db-chips">
          <button className={"chip" + (!kat ? " on" : "")} onClick={() => setKat("")}>Alle</button>
          {WERTE.map((g) => <button key={g.kat} className={"chip" + (kat === g.kat ? " on" : "")} onClick={() => setKat(g.kat)}>{g.kat}</button>)}
        </div>
        <div className="db-legend">
          <span><i className="lg-chg" /> geändert gegenüber {JAHRE[JAHRE.length - 2]}</span>
          <span><i className="lg-chk" /> bitte an der Quelle prüfen</span>
          <span className="db-legend-n">{anzahl} Werte</span>
        </div>
      </div>

      {list.map((g) => (
        <section key={g.kat} className="card db-tcard">
          <h2 className="db-tcard-t">{g.kat}<span>{g.rows.length}</span></h2>
          <table className="wt">
            <colgroup><col className="c-name" />{JAHRE.map((y) => <col key={y} className="c-year" />)}<col className="c-src" /></colgroup>
            <thead><tr><th scope="col">Wert</th>{JAHRE.map((y) => <th key={y} scope="col">{y}</th>)}<th scope="col">Quelle</th></tr></thead>
            <tbody>
              {g.rows.map((r) => {
                const chg = neu(r), chk = pruefen(r), h = chk ? hinweisOhnePruef(r) : r.hinweis;
                return (
                  <tr key={r.name} className={(chg ? "chg" : "") + (chk ? " chk" : "")}>
                    <th scope="row">
                      <span className="wt-name">{r.name}</span>
                      {chk && <span className="db-tag t-warn">{pruefJahr(r) ? pruefJahr(r) + " bitte prüfen" : "bitte prüfen"}</span>}
                      {h && <span className="wt-note">{h}</span>}
                    </th>
                    {JAHRE.map((y, i) => {
                      const v = r.w[i];
                      const same = i && /^unverändert/.test(v || "");
                      return (
                        <td key={y} data-y={y} className={"wt-v" + (i === JAHRE.length - 1 && chg ? " is-new" : "") + (v == null ? " none" : "") + (same ? " same" : "")}>
                          {v == null ? "–" : nb(v)}
                        </td>
                      );
                    })}
                    <td className="wt-src">
                      {(r.q || g.q || []).map((u, i, all) => {
                        const h = host(u), n = all.filter((x) => host(x) === h).length;
                        return <a key={u} href={u} target="_blank" rel="noreferrer" title={u}>{h}{n > 1 ? " " + (all.slice(0, i + 1).filter((x) => host(x) === h).length) : ""}<Icon name="link" size={12} /></a>;
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
      {!list.length && <div className="card"><p className="empty">Nichts gefunden.</p></div>}
      <p className="note">Stand der Werte: {STAND}. Alle Werte mit Quelle – vor Verwendung in Erklärungen im Zweifel an der Quelle prüfen.</p>
    </div>
  );
}
