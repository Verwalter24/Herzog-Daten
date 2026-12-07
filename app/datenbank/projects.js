import GoldTab from "../gold/GoldTab";
import Judikatur from "./Judikatur";
import Gesetze from "./Gesetze";
import Werte from "./Werte";
import Settings from "./Settings";

/** Gruppen im Seitenmenü, in dieser Reihenfolge. */
export const GROUPS = ["Recht", "Werte & Kurse", "Allgemein"];

/**
 * Unterprojekte der Seite /datenbank.
 * Neues Unterprojekt: Komponente anlegen und hier einen Eintrag ergänzen – mehr ist nicht nötig.
 * key erscheint in der Adresse (/datenbank/<key>). Das erste Projekt ist voreingestellt.
 * Das Symbol kommt aus icons.jsx (gleicher Name wie key). short = Kurzname für schmale Bildschirme.
 * Die Komponente bekommt openId (zweiter Teil der Adresse, z. B. /datenbank/judikatur/<id>).
 */
export const PROJECTS = [
  { key: "judikatur", group: "Recht", title: "Entscheidungen", short: "Entscheidungen", desc: "VwGH, BFG und OGH – jeden Montag aus dem RIS geholt, nach Rechtsgebiet sortiert und zusammengefasst.", Component: Judikatur },
  { key: "gesetze", group: "Recht", title: "Bundesgesetzblatt", short: "Gesetze", desc: "Neue Gesetze und Verordnungen aus dem Bundesgesetzblatt – werktags aus dem RIS geholt, steuerlich Relevantes zusammengefasst.", Component: Gesetze },
  { key: "werte", group: "Werte & Kurse", title: "Werte & Tabellen", short: "Werte", desc: "Jährlich wechselnde Steuer- und Sozialversicherungswerte im Vergleich, jeweils mit Quelle.", Component: Werte },
  { key: "gold", group: "Werte & Kurse", title: "Goldpreis", short: "Gold", desc: "Gold je Gramm und Unze sowie türkische Goldmünzen in Euro, täglich aktualisiert.", Component: GoldTab },
  { key: "einstellungen", group: "Allgemein", title: "Einstellungen", short: "Einstellungen", desc: "Design der App sowie Name der App und des Assistenten.", Component: Settings },
];
