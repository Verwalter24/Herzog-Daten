"use client";
import { useEffect, useMemo, useState } from "react";
import { setStand } from "./stand";

const dmy = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : "");
const GER = ["Alle", "VwGH", "BFG", "OGH"];

/** Unterprojekt „Entscheidungen“: Bibliothek der wöchentlich zusammengefassten VwGH-, BFG- und OGH-Entscheidungen. */
export default function Judikatur({ openId = "", neueAnsicht = false }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [kat, setKat] = useState("");
  const [ger, setGer] = useState("Alle");
  const [min, setMin] = useState(1);
  useEffect(() => { if (neueAnsicht) setMin(4); }, [neueAnsicht]); // neue Ansicht: nur Relevanz 4–5 voreingestellt
  const [qs, setQs] = useState("");
  const [open, setOpen] = useState(openId);
  const [busy, setBusy] = useState("");

  const load = () => fetch("/api/judikatur", { cache: "no-store" }).then((r) => r.json())
    .then((j) => { if (j.error) throw new Error(j.error); setD(j); setErr(""); })
    .catch((e) => setErr(e.message));

  useEffect(() => { load(); }, []);
  useEffect(() => { if (d) setStand(d.zuletzt ? "Zuletzt aus dem RIS geholt am " + dmy(d.zuletzt) : "Noch nicht aus dem RIS geholt"); }, [d]);
  useEffect(() => { setOpen(openId); }, [openId]);

  const refresh = async () => {
    setBusy("Neue Entscheidungen werden aus dem RIS geholt …");
    try {
      let first = true;
      for (let i = 0; i < 6; i++) {
        const r = await fetch("/api/judikatur", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "refresh", import: first }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.error) throw new Error(j.error || "Fehler " + r.status);
        first = false;
        await load();
        if (j.import?.fehler?.length) setErr(j.import.fehler.join(" · "));
        if (j.claude) { setBusy(""); setErr(j.import ? `${j.import.neu} neue Entscheidungen geholt – Claude fasst sie am nächsten Werktag in der Früh zusammen.` + (j.import.fehler?.length ? " · " + j.import.fehler.join(" · ") : "") : ""); return; }
        if (!j.offen) break;
        setBusy(`Noch ${j.offen} Entscheidungen offen – es geht weiter …`);
      }
    } catch (e) { setErr(e.message); }
    setBusy("");
  };

  const rows = d?.rows || [];
  const counts = useMemo(() => rows.reduce((m, r) => (r.kategorie ? ((m[r.kategorie] = (m[r.kategorie] || 0) + 1), m) : m), {}), [rows]);
  const list = rows.filter((r) => (!kat || r.kategorie === kat) && (ger === "Alle" || r.gericht === ger) && (r.relevanz || 0) >= min &&
    (!qs || `${r.titel} ${r.kurz} ${r.gz} ${r.stichworte}`.toLowerCase().includes(qs.toLowerCase())));
  const pick = (id) => {
    const nid = open === id ? "" : id;
    setOpen(nid);
    history.replaceState(null, "", "/datenbank/judikatur" + (nid ? "/" + encodeURIComponent(nid) : ""));
  };

  if (!d) return <div className="card">{err ? <p className="warn">{err}</p> : <p className="empty">Lade Entscheidungen …</p>}</div>;

  return (
    <div className="stack">
      <div className="card">
        <div className="db-tools">
          <input type="text" placeholder="Suchen (Titel, Geschäftszahl, Paragraph …)" value={qs} onChange={(e) => setQs(e.target.value)} />
          <select value={ger} onChange={(e) => setGer(e.target.value)}>
            {GER.map((g) => <option key={g} value={g}>{g === "Alle" ? "Alle Gerichte" : g}</option>)}
          </select>
          <select value={min} onChange={(e) => setMin(+e.target.value)}>
            <option value={1}>Alle Stufen</option>
            <option value={3}>Relevanz 3+</option>
            <option value={4}>Relevanz 4+</option>
          </select>
        </div>
        <div className="chips">
          <button className={"chip" + (!kat ? " on" : "")} onClick={() => setKat("")}>Alle ({rows.filter((r) => r.kategorie).length})</button>
          {d.kategorien.filter((k) => counts[k]).map((k) => (
            <button key={k} className={"chip" + (kat === k ? " on" : "")} onClick={() => setKat(k)}>{k} ({counts[k]})</button>
          ))}
        </div>
        {list.length ? list.map((r) => <Item key={r.id} r={r} open={open === r.id} onPick={() => pick(r.id)} />)
          : <p className="empty">{rows.length ? "Keine Entscheidungen für diese Auswahl." : "Noch keine Entscheidungen geladen. Die erste Abfrage läuft montags automatisch – oder jetzt mit „Neue Entscheidungen holen“."}</p>}
        <div className="row" style={{ marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn" onClick={refresh} disabled={!!busy}>{busy ? "Läuft …" : "Neue Entscheidungen holen"}</button>
          <span className="note" style={{ margin: 0 }}>
            {busy || <>Montags aus dem RIS (VwGH, OGH) und der Findok (BFG), zusammengefasst von Claude werktags in der Früh{d.zuletzt ? " · zuletzt " + dmy(d.zuletzt) : ""}{d.offen ? ` · ${d.offen} noch nicht zusammengefasst` : ""}{d.fehler ? ` · ${d.fehler} nicht lesbar` : ""}</>}
          </span>
        </div>
        {err && <p className="warn">{err}</p>}
      </div>
      <p className="note">Zusammenfassungen werden automatisch von Claude erstellt und können Fehler enthalten. Maßgeblich ist der Entscheidungstext.</p>
    </div>
  );
}

function Dots({ n }) {
  if (!n) return null;
  return <span className="cat" title={`Relevanz ${n} von 5`} style={{ letterSpacing: 1 }}>{"●".repeat(n)}{"○".repeat(5 - n)}</span>;
}

function Item({ r, open, onPick }) {
  const [full, setFull] = useState(null);
  const [text, setText] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!open || full) return;
    fetch("/api/judikatur?id=" + encodeURIComponent(r.id)).then((x) => x.json()).then((j) => { if (j.error) throw new Error(j.error); setFull(j); })
      .catch((e) => setErr(e.message));
    if (!r.gelesen) fetch("/api/judikatur", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "read", id: r.id }) }).catch(() => {});
  }, [open]);
  useEffect(() => { if (open) document.getElementById("j-" + r.id)?.scrollIntoView({ block: "nearest" }); }, [open]);
  const readAll = () => {
    setText("");
    fetch("/api/judikatur?text=" + encodeURIComponent(r.id)).then((x) => x.json())
      .then((j) => { if (j.error) throw new Error(j.error); setText(j.text); })
      .catch((e) => { setText(null); setErr(e.message); });
  };
  return (
    <div className="mail" id={"j-" + r.id} style={{ gridTemplateColumns: "10px minmax(0,1fr)" }}>
      <span className={"dot" + (r.gelesen ? " read" : "")} />
      <div>
        <div role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={onPick} onKeyDown={(e) => e.key === "Enter" && onPick()}>
          <div className="f">{r.gericht} · {r.gz} · {dmy(r.datum)}{r.kategorie && <span className="cat">{r.kategorie}</span>}<Dots n={r.relevanz} /></div>
          <div className="su" style={{ fontWeight: 600 }}>{r.titel || (r.status === "fehler" ? "Konnte nicht zusammengefasst werden" : "Wartet auf Zusammenfassung durch Claude")}</div>
          {r.kurz && <div className="pv">{r.kurz}</div>}
        </div>
        {open && (
          <div className="stack" style={{ marginTop: 10 }}>
            {full ? <>
              {full.zusammenfassung && <div className="mailbody" style={{ maxHeight: "none" }}>{full.zusammenfassung}</div>}
              <p className="note" style={{ margin: 0 }}>
                {full.art && <>{full.art} · </>}{full.stichworte && <>Stichworte: {full.stichworte}</>}
                {full.normen && <><br />Normen: {full.normen}</>}
                {full.err && full.status !== "ok" && <><br /><span className="warn">{full.err}</span></>}
              </p>
              <div className="row" style={{ flexWrap: "wrap" }}>
                {text === null && <button className="btn" onClick={readAll}>Ganze Entscheidung lesen</button>}
                {full.url && <a className="btn" href={full.url} target="_blank" rel="noreferrer">Im RIS öffnen</a>}
                <button className="btn" onClick={onPick}>Schließen</button>
              </div>
              {text === "" && <p className="empty">Volltext wird geladen …</p>}
              {text && <div className="mailbody" style={{ maxHeight: "70vh" }}>{text}</div>}
            </> : <p className="empty">{err || "Lade …"}</p>}
            {full && err && <p className="warn">{err}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
