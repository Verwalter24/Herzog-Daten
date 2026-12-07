/** Einheitliche Linien-Symbole der Datenbank (24er-Raster, 1,8 px Strich, currentColor). */
const P = {
  uebersicht: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  judikatur: "M12 3v17M7 20h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z",
  gesetze: "M6 3h8l4 4v14H6zM14 3v4h4M9 11h6M9 14h6M9 17h4",
  fristen: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 14h3v3H8z",
  databox: "M3 13l3-8h12l3 8v7H3zM3 13h5l1.5 3h5L16 13h5",
  werte: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14",
  gold: "M3 19h18l-2.5-6h-13zM7.5 13l2-5h5l2 5M12 3v2M7 4.5l1 1.5M17 4.5l-1 1.5",
  einstellungen: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
  datenbank: "M4.5 5.5c0-1.5 3.4-2.8 7.5-2.8s7.5 1.3 7.5 2.8-3.4 2.8-7.5 2.8-7.5-1.3-7.5-2.8zM4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8",
  zurueck: "M15 18l-6-6 6-6",
  weiter: "M9 6l6 6-6 6",
  auf: "M6 9l6 6 6-6",
  link: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
};

export default function Icon({ name, size = 20, className = "" }) {
  return (
    <svg className={"db-ico " + className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] || P.uebersicht} />
    </svg>
  );
}
