"use client";
import { useEffect, useMemo, useState } from "react";
import { setStand } from "../datenbank/stand";

const fmt = (n, d = 2) => Number(n).toLocaleString("de-AT", { minimumFractionDigits: d, maximumFractionDigits: d });
const dmy = (iso) => (iso || "").split("-").reverse().join(".");
const RANGES = [["30 Tage", 30], ["90 Tage", 90], ["1 Jahr", 365]];

/** Unterprojekt „Goldpreis“ im Reiter Datenbank. */
export default function GoldTab() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [auf, setAuf] = useState("");
  const [range, setRange] = useState(90);
  const [coin, setCoin] = useState("ceyrek");
  const load = async (body) => {
    setBusy(true); setErr(null);
    try {
      const r = await fetch("/api/gold", body
        ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" }
        : { cache: "no-store" });
      if (r.status === 401) { location.reload(); return; }
      const j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error || "Fehler " + r.status);
      setD(j); setAuf(String(j.aufschlag));
    } catch (e) { setErr(String(e.message || e)); }
    setBusy(false);
  };
  useEffect(() => { load(); }, []);

  const rows = d?.rows || [];
  const last = rows[rows.length - 1], prev = rows[rows.length - 2];
  useEffect(() => { if (last) setStand("Kurse vom " + dmy(last.day)); }, [last?.day]);
  const eurG = (r) => r.usd_oz / r.eur_usd / d.oz;
  const series = useMemo(() => {
    if (!rows.length) return [];
    const c = d.coins.find((x) => x.key === coin);
    return rows.slice(-range).map((r) => ({ day: r.day, v: eurG(r) * c.fine }));
  }, [d, range, coin]);

  if (!d) return <div className="stack"><div className="card">{err ? <p className="warn">{err}</p> : <p className="empty">Lade Goldpreise …</p>}</div></div>;
  if (!last) return (
    <div className="stack"><div className="card">
      <p className="empty">Noch keine Kursdaten.</p>
      {d.warn && <p className="warn">{d.warn}</p>}
      <button className="btn pri" onClick={() => load({ refresh: true })} disabled={busy}>Jetzt abrufen</button>
    </div></div>
  );

  const g = eurG(last), gPrev = prev ? eurG(prev) : null;
  const k = 1 + (Number(d.aufschlag) || 0) / 100;
  const chg = gPrev ? (g / gPrev - 1) * 100 : null;

  return (
    <div className="stack">
      {(err || d.warn) && <p className="warn box">{err || "Aktualisierung fehlgeschlagen: " + d.warn}</p>}

      <div className="kpis">
        <div className="kpi"><div className="big sm">{fmt(g)} €</div><span>Feingold je Gramm{chg !== null && <> · {chg >= 0 ? "▲" : "▼"} {fmt(Math.abs(chg))} %</>}</span></div>
        <div className="kpi"><div className="big sm">{fmt(g * d.oz)} €</div><span>Feinunze · {fmt(last.usd_oz)} USD</span></div>
        <div className="kpi"><div className="big sm">{fmt(g * d.coins.find((c) => c.key === "ceyrek").fine * k)} €</div><span>Çeyrek inkl. {fmt(d.aufschlag, 1)} %</span></div>
      </div>

      <div className="card">
        <h2>Gold · Münzen</h2>
        <div className="tbl">
          <table>
            <thead><tr>
              <th>Münze</th><th className="n">Feingold</th><th className="n">Goldwert €</th><th className="n">inkl. {fmt(d.aufschlag, 1)} % €</th>
            </tr></thead>
            <tbody>{d.coins.map((c) => (
              <tr key={c.key}>
                <td><b>{c.name}</b><div className="note" style={{ margin: 0 }}>{fmt(c.gross)} g</div></td>
                <td className="n">{fmt(c.fine, 3)} g</td>
                <td className="n"><b>{fmt(g * c.fine)}</b></td>
                <td className="n">{fmt(g * c.fine * k)}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <p className="note">Reiner Materialwert aus dem Feingoldgehalt (22 Karat, 916,6 ‰). Juweliere verlangen meist 3–6 % mehr.</p>
      </div>

      <div className="card">
        <h2>Gold · Verlauf</h2>
        <div className="chips">
          {d.coins.map((c) => <button key={c.key} className={"chip" + (coin === c.key ? " on" : "")} onClick={() => setCoin(c.key)}>{c.name.replace(" Altın", "")}</button>)}
        </div>
        <div className="chips">
          {RANGES.map(([l, n]) => <button key={n} className={"chip" + (range === n ? " on" : "")} onClick={() => setRange(n)}>{l}</button>)}
        </div>
        <Chart data={series} />
      </div>

      <div className="card">
        <h2>Gold · Einstellungen</h2>
        <div className="lbl">Juwelier-Aufschlag in %</div>
        <div className="row" style={{ marginTop: 10, maxWidth: 360 }}>
          <input type="number" min="0" max="50" step="0.5" value={auf} onChange={(e) => setAuf(e.target.value)} />
          <button className="btn" onClick={() => load({ aufschlag: Number(auf) })} disabled={busy}>Speichern</button>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" onClick={() => load({ refresh: true })} disabled={busy}>{busy ? "Lädt …" : "Kurse jetzt aktualisieren"}</button>
        </div>
        <p className="note">Stand {dmy(last.day)} · EZB-Kurs vom {dmy(last.fx_date)}: 1 € = {fmt(last.eur_usd, 4)} USD. Goldkurs: gold-api.com, Devisen: Europäische Zentralbank.</p>
      </div>
    </div>
  );
}

function Chart({ data }) {
  const [hover, setHover] = useState(null);
  if (data.length < 2) return <p className="empty">Der Verlauf füllt sich ab jetzt täglich (bisher {data.length} Tag).</p>;
  const W = 640, H = 220, P = { l: 56, r: 12, t: 22, b: 24 };
  const vs = data.map((x) => x.v), min = Math.min(...vs), max = Math.max(...vs), pad = (max - min) * 0.1 || max * 0.01;
  const lo = min - pad, hi = max + pad;
  const x = (i) => P.l + (i / (data.length - 1)) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
  const path = data.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const ticks = [lo, (lo + hi) / 2, hi];
  const h = hover !== null ? data[hover] : null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block", color: "var(--mut)" }}
      onMouseLeave={() => setHover(null)}
      onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - b.left) / b.width) * W;
        setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - P.l) / (W - P.l - P.r)) * (data.length - 1))))); }}>
      {ticks.map((t, i) => <g key={i}><line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
        <text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="12" fill="currentColor">{fmt(t, 0)}</text></g>)}
      <text x={P.l} y={H - 6} fontSize="12" fill="currentColor">{dmy(data[0].day)}</text>
      <text x={W - P.r} y={H - 6} fontSize="12" textAnchor="end" fill="currentColor">{dmy(data[data.length - 1].day)}</text>
      <path d={path} fill="none" stroke="var(--accink)" strokeWidth="2.5" strokeLinejoin="round" />
      {h && <g><line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="var(--line)" />
        <circle cx={x(hover)} cy={y(h.v)} r="4.5" fill="var(--accink)" />
        <text x={Math.min(Math.max(x(hover), P.l + 60), W - 70)} y={14} fontSize="13" textAnchor="middle" fill="var(--ink)">{dmy(h.day)} · {fmt(h.v)} €</text></g>}
    </svg>
  );
}
