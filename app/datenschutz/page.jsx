export const metadata = { title: "Datenschutz – Herzog" };

export default function Datenschutz() {
  return (
    <main className="wrap" style={{ maxWidth: 720, padding: "40px 16px" }}>
      <h1>Datenschutz.</h1>
      <p className="sub">Stand: Dezember 2026</p>
      <div className="card stack">
        <p>Herzog ist eine private Assistenz-Anwendung von Ferhat Yilmaz und wird ausschließlich von ihm selbst genutzt. Eine Anmeldung ist nur für freigegebene Konten möglich.</p>
        <h2>Welche Daten verarbeitet werden</h2>
        <p>Nach ausdrücklicher Verbindung liest Herzog Termine aus verbundenen Microsoft- und Google-Kalendern sowie E-Mails aus verbundenen Microsoft-Postfächern, um sie übersichtlich anzuzeigen. Termine werden nur angelegt, geändert oder gelöscht, wenn der Nutzer das in Herzog selbst auslöst.</p>
        <h2>Speicherung und Weitergabe</h2>
        <p>Gespeichert werden nur die Zugangsschlüssel der verbundenen Konten (verschlüsselt) sowie selbst angelegte Aufgaben, Zeiten und Geburtstage. Kalender- und Maildaten werden nicht dauerhaft gespeichert, nicht an Dritte weitergegeben und nicht für Werbung verwendet. Die Nutzung von Daten aus Google-APIs entspricht der Google API Services User Data Policy einschließlich der Anforderungen zur eingeschränkten Nutzung.</p>
        <h2>Widerruf</h2>
        <p>Die Verbindung kann jederzeit in Herzog unter Einstellungen entfernt oder unter myaccount.google.com/permissions bzw. im Microsoft-Konto widerrufen werden.</p>
        <h2>Kontakt</h2>
        <p>Ferhat Yilmaz, office@f-tax.at</p>
      </div>
    </main>
  );
}
