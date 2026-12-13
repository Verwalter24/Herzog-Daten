import GoldTab from "../gold/GoldTab";
import Judikatur from "./Judikatur";
import Gesetze from "./Gesetze";
import Werte from "./Werte";
import Settings from "./Settings";

/**
 * Reiter der Datenbank (Seite /datenbank) – wie im Büro oben (Computer) bzw. unten (Handy).
 * tab: false = kein Reiter (Einstellungen über das Zahnrad).
 * Neues Unterprojekt: Komponente anlegen und hier einen Eintrag ergänzen – mehr ist nicht nötig.
 * key erscheint in der Adresse (/datenbank/<key>). Das erste Projekt ist voreingestellt.
 * Das Symbol kommt aus icons.jsx (gleicher Name wie key). short = Kurzname für schmale Bildschirme.
 * Die Komponente bekommt openId (zweiter Teil der Adresse, z. B. /datenbank/judikatur/<id>).
 */
export const PROJECTS = [
  { key: "judikatur", title: "Entscheidungen", short: "Judikatur", desc: "VwGH, BFG und OGH – jeden Montag aus RIS und Findok geholt, nach Rechtsgebiet sortiert und zusammengefasst.", Component: Judikatur },
  { key: "gesetze", title: "Bundesgesetzblatt", short: "Gesetze", desc: "Neue Gesetze und Verordnungen aus dem Bundesgesetzblatt – werktags aus dem RIS geholt, steuerlich Relevantes zusammengefasst.", Component: Gesetze },
  { key: "werte", title: "Werte & Tabellen", short: "Werte", desc: "Jährlich wechselnde Steuer- und Sozialversicherungswerte im Vergleich, jeweils mit Quelle.", Component: Werte },
  { key: "gold", title: "Goldpreis", short: "Gold", desc: "Gold je Gramm und Unze sowie türkische Goldmünzen in Euro, täglich aktualisiert.", Component: GoldTab },
  { key: "einstellungen", tab: false, title: "Einstellungen", short: "Einstellungen", desc: "Design der App sowie Name der App und des Assistenten.", Component: Settings },
];
