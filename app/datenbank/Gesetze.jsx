"use client";
import { useEffect, useMemo, useState } from "react";
import { setStand } from "./stand";

const dmy = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : "");
const TEILE = ["Alle", "I", "II", "III"];

/** Unterprojekt „Bundesgesetzblatt“: neue Gesetze und Verordnungen, steuerlich Relevantes von Claude zusammengefasst. */
export default function Gesetze({ openId = "" }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [kat, setKat] = useState("");
  const [teil, setTeil] = useState("Alle");
  const [nurRel, setNurRel] = useState(true);
  const [qs, setQs] = useState("");
  const [open, setOpen] = useState(openId);
  const [busy, setBusy] = useState("");

  const load = () => fetch("/api/bgbl", { cache: "no-store" }).then((r) => r.json())
    .then((j) => { if (j.error) throw new Error(j.error); setD(j); })
    .catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  useEffect(() => { if (d) setStand(d.zuletzt ? "Zuletzt aus dem RIS geholt am " + dmy(d.zuletzt) : "Noch nicht aus dem RIS geholt"); }, [d]);
  useEffect(() => { setOpen(openId); }, [openId]);

  const refresh = async () => {
    setBusy("Neue Kundmachungen werden aus dem RIS geholt …"); setErr("");
    try {
      const r = await fetch("/api/bgbl", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "import" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error(j.error || "Fehler " + r.status);
      await load();
      setErr(`${j.neu} neue Kundmachungen geholt – Claude fasst die steuerlich relevanten am nächsten Werktag in der Früh zusammen.` + (j.fehler?.length ? " · " + j.fehler.join(" · ") : ""));
    } catch (e) { setErr(e.message); }
    setBusy("");
  };

  const rows = d?.rows || [];
  const counts = useMemo(() => rows.reduce((m, r) => (r.kategorie ? ((m[r.kategorie] = (m[r.kategorie] || 0) + 1), m) : m), {}), [rows]);
  const list = rows.filter((r) => (!kat || r.kategorie === kat) && (teil === "Alle" || r.teil === teil) &&
    (!nurRel || r.status === "neu" || (r.relevanz || 0) >= 3) &&
    (!qs || `${r.nummer} ${r.titel} ${r.kurztitel} ${r.kurz} ${r.stichworte}`.toLowerCase().includes(qs.toLowerCase())));
  const pick = (id) => {
    const nid = open === id ? "" : id;
    setOpen(nid);
    history.replaceState(null, "", "/datenbank/gesetze" + (nid ? "/" + encodeURIComponent(nid) : ""));
  };

  if (!d) return <div className="card">{err ? <p className="warn">{err}</p> : <p className="empty">Lade Bundesgesetzblatt …</p>}</div>;

  return (
    <div className="stack">
      <div className="card">
        <div className="db-tools">
          <input type="text" placeholder="Suchen (Titel, BGBl-Nummer, Gesetz …)" value={qs} onChange={(e) => setQs(e.target.value)} />
          <select value={teil} onChange={(e) => setTeil(e.target.value)}>
            {TEILE.map((t) => <option key={t} value={t}>{t === "Alle" ? "Alle Teile" : "BGBl. " + t}</option>)}
          </select>
          <label className="db-check">
            <input type="checkbox" checked={nurRel} onChange={(e) => setNurRel(e.target.checked)} /> Nur steuerlich relevante
          </label>
        </div>
        <div className="chips">
          <button className={"chip" + (!kat ? " on" : "")} onClick={() => setKat("")}>Alle</button>
          {d.kategorien.filter((k) => counts[k]).map((k) => (
            <button key={k} className={"chip" + (kat === k ? " on" : "")} onClick={() => setKat(k)}>{k} ({counts[k]})</button>
          ))}
        </div>
        {list.length ? list.map((r) => <Item key={r.id} r={r} open={open === r.id} onPick={() => pick(r.id)} />)
          : <p className="empty">{rows.length ? "Keine Kundmachungen für diese Auswahl." : "Noch nichts geladen. Die Abfrage läuft werktags automatisch – oder jetzt mit „Neue Kundmachungen holen“."}</p>}
        <div className="row" style={{ marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn" onClick={refresh} disabled={!!busy}>{busy ? "Läuft …" : "Neue Kundmachungen holen"}</button>
          <span className="note" style={{ margin: 0 }}>
            {busy || <>Werktags aus dem RIS, zusammengefasst von Claude{d.zuletzt ? " · zuletzt " + dmy(d.zuletzt) : ""}{d.offen ? ` · ${d.offen} noch nicht eingeordnet` : ""}</>}
          </span>
        </div>
        {err && <p className={/geholt/.test(err) ? "note" : "warn"}>{err}</p>}
      </div>
      <p className="note">Zusammenfassungen werden automatisch von Claude erstellt und können Fehler enthalten. Maßgeblich ist die authentische Fassung im RIS.</p>
    </div>
  );
}

function Dots({ n }) {
  if (!n) return null;
  return <span className="cat" title={`Relevanz ${n} von 5`} style={{ letterSpacing: 1 }}>{"●".repeat(n)}{"○".repeat(5 - n)}</span>;
}

function Item({ r, open, onPick }) {
  const [full, setFull] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!open || full) return;
    fetch("/api/bgbl?id=" + encodeURIComponent(r.id)).then((x) => x.json()).then((j) => { if (j.error) throw new Error(j.error); setFull(j); })
      .catch((e) => setErr(e.message));
    if (!r.gelesen) fetch("/api/bgbl", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "read", id: r.id }) }).catch(() => {});
  }, [open]);
  useEffect(() => { if (open) document.getElementById("g-" + r.id)?.scrollIntoView({ block: "nearest" }); }, [open]);
  return (
    <div className="mail" id={"g-" + r.id} style={{ gridTemplateColumns: "10px minmax(0,1fr)" }}>
      <span className={"dot" + (r.gelesen ? " read" : "")} />
      <div>
        <div role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={onPick} onKeyDown={(e) => e.key === "Enter" && onPick()}>
          <div className="f">{r.nummer} · {dmy(r.datum)}{r.typ && <> · {r.typ}</>}{r.kategorie && <span className="cat">{r.kategorie}</span>}<Dots n={r.relevanz} /></div>
          <div className="su" style={{ fontWeight: 600 }}>{r.schlagzeile || r.kurztitel || r.titel}</div>
          {r.kurz ? <div className="pv">{r.kurz}</div> : r.schlagzeile ? null : r.status === "neu" && <div className="pv">Wartet auf Einordnung durch Claude</div>}
        </div>
        {open && (
          <div className="stack" style={{ marginTop: 10 }}>
            {full ? <>
              {full.titel && <p className="note" style={{ margin: 0 }}>{full.titel}</p>}
              {full.zusammenfassung && <div className="mailbody" style={{ maxHeight: "none" }}>{full.zusammenfassung}</div>}
              <p className="note" style={{ margin: 0 }}>
                {full.inkraft && <>Inkrafttreten: {full.inkraft}<br /></>}
                {full.stichworte && <>Stichworte: {full.stichworte}</>}
              </p>
              <div className="row" style={{ flexWrap: "wrap" }}>
                {full.pdf_url && <a className="btn" href={full.pdf_url} target="_blank" rel="noreferrer">PDF (authentisch)</a>}
                {full.url && <a className="btn" href={full.url} target="_blank" rel="noreferrer">Im RIS öffnen</a>}
                <button className="btn" onClick={onPick}>Schließen</button>
              </div>
            </> : <p className="empty">{err || "Lade …"}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
