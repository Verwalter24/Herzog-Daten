/**
 * Jährlich wechselnde Werte (Österreich). Pflege: neue Jahresspalte in JAHRE ergänzen und je Zeile einen Wert in w anhängen.
 * Jede Zeile hat eine Quelle; „bitte prüfen“ = nur indirekt belegt (Recherche Dez. 2026 über Suchauszüge der Quellen).
 */
export const JAHRE = [2025, 2026];
export const STAND = "Dezember 2026";

const USP_AB = "https://www.usp.gv.at/themen/steuern-finanzen/einkommensteuer-ueberblick/weitere-informationen-est/steuerabsetzbetraege.html";
const USP_T = "https://www.usp.gv.at/themen/steuern-finanzen/einkommensteuer-ueberblick/weitere-informationen-est/tarifstufen.html";
const WKO_SV26 = "https://www.wko.at/entlohnung/beitragswesen-dienstnehmer-2026";
const PRUEF = "bitte prüfen – nur indirekt belegt";

export const WERTE = [
  {
    kat: "Sozialversicherung",
    rows: [
      { name: "Geringfügigkeitsgrenze", w: ["551,10 €/Monat", "551,10 €/Monat"], hinweis: "2026 eingefroren (Budgetbegleitgesetz 2025)", q: [WKO_SV26, "https://www.wko.at/ooe/news/sozialrecht-neu"] },
      { name: "Höchstbeitragsgrundlage ASVG täglich", w: ["215,00 €", "231,00 €"], q: ["https://ris.bka.gv.at/Dokumente/BgblAuth/BGBLA_2025_II_263/BGBLA_2025_II_263.rtf"] },
      { name: "Höchstbeitragsgrundlage ASVG monatlich", w: ["6.450 €", "6.930 €"], q: [WKO_SV26] },
      { name: "Höchstbeitragsgrundlage Sonderzahlungen", w: ["12.900 €/Jahr", "13.860 €/Jahr"], q: [WKO_SV26] },
      { name: "Höchstbeitragsgrundlage GSVG/FSVG", w: ["7.525 €/Monat · 90.300 €/Jahr", "8.085 €/Monat · 97.020 €/Jahr"], hinweis: "auch freie Dienstnehmer ohne Sonderzahlungen", q: ["https://www.ris.bka.gv.at/Dokumente/BgblAuth/BGBLA_2024_II_417/BGBLA_2024_II_417.pdf", "https://www.wko.at/vlbg/arbeitsrecht-sozialrecht/sozialversicherungswerte-2026--uebersicht"] },
      { name: "GSVG Mindestbeitragsgrundlage KV/PV", w: ["551,10 €/Monat", "551,10 €/Monat"], q: ["https://www.wko.at/sozialversicherung/gewerbliche-sozialversicherungsbeitraege-ausmass"] },
      { name: "GSVG Beitragssätze PV / KV / Selbständigenvorsorge", w: ["18,5 % / 6,80 % / 1,53 %", "18,5 % / 6,80 % / 1,53 %"], q: ["https://www.wko.at/sozialversicherung/gewerbliche-sozialversicherungsbeitraege-ausmass"] },
      { name: "GSVG Unfallversicherung", w: [null, "12,95 €/Monat"], hinweis: PRUEF + " (eine Quelle nennt 12,96 €)", q: ["https://www.wko.at/sozialversicherung/gewerbliche-sozialversicherungsbeitraege-ausmass"] },
      { name: "SV-Dienstnehmeranteil Angestellte", w: ["18,07 %", "18,07 %"], hinweis: "Wien 2026: 18,32 % (Wohnbauförderung 0,75 %)", q: [WKO_SV26] },
    ],
  },
  {
    kat: "Einkommensteuer-Tarif",
    rows: [
      { name: "0 % bis", w: ["13.308 €", "13.539 €"], hinweis: "2026: Anhebung nur um 2/3 der Inflation (1,7333 %)", q: [USP_T] },
      { name: "20 % bis", w: ["21.617 €", "21.992 €"], q: [USP_T] },
      { name: "30 % bis", w: ["35.836 €", "36.458 €"], q: [USP_T] },
      { name: "40 % bis", w: ["69.166 €", "70.365 €"], q: [USP_T] },
      { name: "48 % bis", w: ["103.072 €", "104.859 €"], q: [USP_T] },
      { name: "50 % bis / 55 % darüber", w: ["1.000.000 €", "1.000.000 €"], hinweis: "55 %-Stufe befristet bis 2029", q: [USP_T] },
    ],
  },
  {
    kat: "Absetzbeträge",
    rows: [
      { name: "Verkehrsabsetzbetrag", w: ["487 €", "496 €"], q: [USP_AB] },
      { name: "Erhöhter Verkehrsabsetzbetrag", w: ["838 € (Einschleifung 14.812–15.782 €)", "853 € (15.069–16.056 €)"], q: [USP_AB] },
      { name: "Zuschlag zum Verkehrsabsetzbetrag", w: ["790 € (19.424–29.743 €)", "804 € (19.761–30.259 €)"], q: [USP_AB] },
      { name: "Pensionistenabsetzbetrag", w: ["1.002 € (21.245–30.957 €)", "1.020 € (21.614–31.494 €)"], q: [USP_AB] },
      { name: "Erhöhter Pensionistenabsetzbetrag", w: ["1.476 € (24.196–30.957 €)", "1.502 € (24.616–31.494 €)"], q: [USP_AB] },
      { name: "AVAB/AEAB mit 1 / 2 Kindern", w: ["601 € / 813 €", "612 € / 828 €"], q: [USP_AB] },
      { name: "AVAB/AEAB je weiteres Kind", w: ["268 €", "273 €"], q: ["https://ris.bka.gv.at/eli/bgbl/1988/400/P33/NOR40269378"] },
      { name: "Zuverdienstgrenze Partner (AVAB)", w: ["7.284 €", "7.411 €"], q: ["https://www.bmf.gv.at/themen/steuern/arbeitnehmerveranlagung/steuertarif-steuerabsetzbetraege/alleinverdiener-alleinerzieher-absetzbetrag.html"] },
      { name: "Unterhaltsabsetzbetrag 1. / 2. / ab 3. Kind", w: ["37 / 55 / 73 €/Monat", "38 / 56 / 75 €/Monat"], q: [USP_AB] },
      { name: "Familienbonus Plus unter 18 / ab 18", w: ["2.000,16 € / 700,08 €", "2.000,16 € / 700,08 €"], hinweis: "nicht valorisiert", q: [USP_AB] },
      { name: "Kindermehrbetrag", w: ["700 €", "700 €"], q: [USP_AB] },
      { name: "Kinderabsetzbetrag", w: ["70,90 €/Monat", "70,90 €/Monat"], hinweis: "2026 eingefroren", q: [USP_AB] },
    ],
  },
  {
    kat: "Pendler & Reisekosten",
    rows: [
      { name: "Kleines Pendlerpauschale 20–40 / 40–60 / über 60 km", w: ["58 / 113 / 168 €/Monat", "58 / 113 / 168 €/Monat"], q: ["https://www.wko.at/lohnverrechnung/pendlerpauschale-pendlereuro"] },
      { name: "Großes Pendlerpauschale 2–20 / 20–40 / 40–60 / über 60 km", w: ["31 / 123 / 214 / 306 €/Monat", "31 / 123 / 214 / 306 €/Monat"], q: ["https://www.wko.at/lohnverrechnung/pendlerpauschale-pendlereuro"] },
      { name: "Pendlereuro", w: ["2 €/km", "6 €/km"], hinweis: "je km einfache Wegstrecke und Jahr", q: ["https://www.bmf.gv.at/themen/steuern/arbeitnehmerveranlagung/pendlerfoerderung-das-pendlerpauschale/informationen-zur-pendlerfoerderung.html"] },
      { name: "Kilometergeld PKW", w: ["0,50 €/km", "0,50 €/km"], hinweis: "max. 30.000 km/Jahr", q: ["https://www.bmf.gv.at/steuern/fahrzeuge/kilometergeld.html"] },
      { name: "Kilometergeld Motorrad / Fahrrad", w: ["0,50 € bis 30.6., danach 0,25 €", "0,25 €/km"], hinweis: "Fahrrad max. 3.000 km/Jahr", q: ["https://www.bmf.gv.at/steuern/fahrzeuge/kilometergeld.html"] },
      { name: "Kilometergeld Mitfahrer", w: ["0,15 €/km", "0,15 €/km"], q: ["https://www.bmf.gv.at/steuern/fahrzeuge/kilometergeld.html"] },
      { name: "Tagesgeld Inland", w: ["30 €/Tag", "30 €/Tag"], hinweis: "§ 26 Z 4 EStG", q: ["https://ris.bka.gv.at/Dokumente/Bundesnormen/NOR40279890/NOR40279890.rtf"] },
      { name: "Nächtigungsgeld Inland", w: ["17 €/Nacht", "17 €/Nacht"], q: ["https://ris.bka.gv.at/Dokumente/Bundesnormen/NOR40279890/NOR40279890.rtf"] },
    ],
  },
  {
    kat: "Sachbezüge",
    rows: [
      { name: "PKW: CO2-Grenzwert", w: ["126 g/km", "126 g/km"], hinweis: "WLTP", q: ["https://www.wko.at/lohnverrechnung/kfz-sachbezug"] },
      { name: "PKW: 2 % bzw. 1,5 % (unter Grenzwert)", w: ["max. 960 € / 720 €", "max. 960 € / 720 €"], hinweis: "E-Auto 0 %", q: ["https://www.bmf.gv.at/themen/steuern/arbeitnehmerveranlagung/pendlerfoerderung-das-pendlerpauschale/sachbezug-kraftfahrzeug.html"] },
      { name: "Sachbezugszinssatz Arbeitgeberdarlehen", w: ["4,5 %", "3,0 %"], q: ["https://www.forum-media.at/news/Personal-Management/Arbeitsrecht/Zinsersparnis-bei-Arbeitgeberdarlehen-und-Gehaltsvorschuessen-2026"] },
    ],
  },
  {
    kat: "Lohnsteuer Sonderzahlungen",
    rows: [
      { name: "Sonstige Bezüge im Jahressechstel", w: ["0 % bis 620 €, 6 % bis 25.000 €, 27 % bis 50.000 €, 35,75 % bis 83.333 €", "unverändert"], q: ["https://ris.bka.gv.at/Dokumente/Bundesnormen/NOR40274896/NOR40274896.rtf"] },
      { name: "Freigrenze Jahressechstel", w: ["2.570 €", "2.615 €"], q: ["https://www.wko.at/lohnverrechnung/sonstige-bezuege-lohnsteuerliche-behandlung-faq"] },
    ],
  },
  {
    kat: "Betrieb & Gewinnermittlung",
    rows: [
      { name: "Grundfreibetrag (Gewinnfreibetrag)", w: ["15 % bis 33.000 € (max. 4.950 €)", "15 % bis 33.000 € (max. 4.950 €)"], q: ["https://www.wko.at/oe/steuern/der-gewinnfreibetrag"] },
      { name: "Investitionsbedingter Gewinnfreibetrag", w: ["13 % bis 178.000 €, 7 % bis 353.000 €, 4,5 % bis 583.000 €; max. 46.400 €", "unverändert"], hinweis: "ab 2027 keine Wertpapiere mehr begünstigt", q: ["https://www.wko.at/steuern/neuerungen-gewinnfreibetrag-ab-2027"] },
      { name: "Geringwertige Wirtschaftsgüter", w: ["1.000 €", "1.000 €"], q: ["https://www.usp.gv.at/themen/steuern-finanzen/steuerliche-gewinnermittlung/weitere-informationen-zur-steuerlichen-gewinnermittlung/betriebseinnahmen-und-ausgaben/geringwertige-wirtschaftsgueter.html"] },
      { name: "Basispauschalierung Umsatzgrenze / Satz", w: ["320.000 € / 13,5 %", "420.000 € / 15 %"], hinweis: "6 %-Satz unverändert", q: ["https://www.usp.gv.at/aktuelles/newsliste/basispauschalierung-hoehere-grenzen-ab-2025-und-2026.html"] },
      { name: "Kleinunternehmerpauschalierung", w: ["55.000 €; 45 % bzw. 20 % (Dienstleister)", "55.000 €; 45 % bzw. 20 %"], hinweis: "2026: " + PRUEF, q: ["https://www.wko.at/service/steuern/pauschalierung-fuer-kleinunternehmer.html"] },
    ],
  },
  {
    kat: "Umsatzsteuer",
    rows: [
      { name: "Kleinunternehmergrenze", w: ["55.000 € brutto (Toleranz bis 60.500 €)", "55.000 € brutto (Toleranz bis 60.500 €)"], q: ["https://www.usp.gv.at/themen/steuern-finanzen/umsatzsteuer-ueberblick/weitere-informationen-zur-umsatzsteuer/weitere-steuertatbestaende-und-befreiungen/kleinunternehmen.html"] },
      { name: "Steuersätze", w: ["20 % / 13 % / 10 %", "20 % / 13 % / 10 % · 4,9 % ab 1.7.2026"], hinweis: "4,9 % für bestimmte Grundnahrungsmittel (BGBl. I 37/2026), ohne Fleisch und Gastronomie", q: ["https://www.usp.gv.at/aktuelles/newsliste/neuer_ustsatz.html"] },
      { name: "Monatliche UVA ab Vorjahresumsatz über", w: ["100.000 €", "100.000 €"], hinweis: "darunter Quartal", q: ["https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10004873"] },
    ],
  },
  {
    kat: "Körperschaften & Kapital",
    rows: [
      { name: "Körperschaftsteuersatz", w: ["23 %", "23 %"], q: ["https://www.wko.at/steuern/koest-koerperschaftsteuer"] },
      { name: "Mindest-KöSt GmbH", w: ["500 €/Jahr", "500 €/Jahr"], q: ["https://www.usp.gv.at/themen/steuern-finanzen/koerperschaftsteuer-ueberblick/weitere-informationen-zur-koerperschaftsteuer/mindestkoerperschaftsteuer.html"] },
      { name: "KESt", w: ["27,5 % (Geldeinlagen 25 %)", "27,5 % (Geldeinlagen 25 %)"], q: ["https://www.wko.at/steuern/koest-koerperschaftsteuer"] },
    ],
  },
  {
    kat: "Familie & Sonstiges",
    rows: [
      { name: "Familienbeihilfe ab Geburt / 3 / 10 / 19 Jahre", w: ["138,40 / 148,00 / 171,80 / 200,40 €", "unverändert (eingefroren)"], q: ["https://www.wko.at/entlohnung/nebenverdienstgrenzen-2026"] },
      { name: "Zuverdienstgrenze Studierende (Familienbeihilfe)", w: ["17.212 €", "17.212 €"], q: ["https://www.wko.at/entlohnung/nebenverdienstgrenzen-2026"] },
      { name: "Pflichtveranlagung ohne lohnsteuerpflichtige Einkünfte ab", w: ["13.308 €", "13.539 €"], q: ["https://www.oesterreich.gv.at/de/themen/arbeit_beruf_und_pension/arbeitnehmerveranlagung/Seite.340000"] },
      { name: "Pflichtveranlagung mit lohnsteuerpflichtigen Einkünften ab", w: [null, "14.769 € (Nebeneinkünfte über 730 €)"], q: ["https://www.oesterreich.gv.at/de/themen/arbeit_beruf_und_pension/arbeitnehmerveranlagung/Seite.340000"] },
    ],
  },
];
