# Herzog Daten

Bereich Datenbank von Herzog: Übersicht, Entscheidungen (RIS), Bundesgesetzblatt, Werte & Tabellen, Goldpreis – gleich aufgebaut wie Büro und Kanzlei (Reiter oben bzw. am Handy unten).
Die Kanzlei-Funktionen (Mandanten, Aufgaben, Honorare, DataBox, Mail) liegen im Projekt Herzog.

Umgebungsvariablen: `DATABASE_URL`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, `SESSION_SECRET`, `ALLOWED_EMAILS`,
`CRON_SECRET`, `JUDIKATUR_TOKEN`, optional `OPENAI_API_KEY` und/oder `ANTHROPIC_API_KEY` (Claude springt ein, wenn OpenAI ausfällt;
`AI_PROVIDER=claude` nimmt nur Claude, `ANTHROPIC_MODEL` wählt das Modell), `KANZLEI_URL` (Link zurück zur Kanzlei).
