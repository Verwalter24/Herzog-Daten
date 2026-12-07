"use client";
import { useEffect, useState } from "react";
import { DESIGNS, lookLabel, wantedLook, chooseLook } from "../look";

/** Allgemeine Einstellungen der App: Design und Name der App bzw. des Assistenten. */
export default function Settings() {
  const appName = (typeof document !== "undefined" && document.documentElement.dataset.appName) || "";
  const [name, setName] = useState(appName);
  const [msg, setMsg] = useState(null);
  const [look, setLook] = useState("");
  useEffect(() => { setLook(wantedLook()); }, []);

  const save = async () => {
    setMsg(null);
    try {
      const r = await fetch("/api/brand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }), cache: "no-store" });
      const j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error || "Fehler " + r.status);
      setMsg("Gespeichert. Die Seite lädt neu …");
      setTimeout(() => location.reload(), 600);
    } catch (e) { setMsg(String(e.message || e)); }
  };
  const pickLook = (d) => { setLook(d); chooseLook(d); };

  return (
    <div className="stack">
      <div className="card">
        <h2>Design</h2>
        <p className="note" style={{ marginTop: 4 }}>Gilt für die ganze App, die Datenbank und die Honorare – auf allen Geräten.</p>
        <div className="chips db-seg" role="radiogroup" aria-label="Design" style={{ marginTop: 10 }}>
          {DESIGNS.map((d) => (
            <button key={d} type="button" role="radio" aria-checked={look === d} className={"chip" + (look === d ? " on" : "")} onClick={() => pickLook(d)}>
              {lookLabel(d, appName)}
            </button>
          ))}
        </div>
      </div>
      <div className="card">
        <h2>Name der App und des Assistenten</h2>
        <div className="row" style={{ marginTop: 10, maxWidth: 360 }}>
          <input type="text" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn" onClick={save} disabled={!name.trim()}>Speichern</button>
        </div>
        {msg && <p className="note">{msg}</p>}
      </div>
    </div>
  );
}
