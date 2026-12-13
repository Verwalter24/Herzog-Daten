import "./globals.css";
import "./nav-extra.css";
import { getName, getDesign, OLD_NAMES } from "@/lib/brand";
import { LOOK_SCRIPT } from "./look";

export async function generateMetadata() {
  const name = await getName();
  const n = encodeURIComponent(name);
  return {
    title: name,
    description: "Datenbank: Judikatur, Gesetze, Werte und Kurse.",
    icons: { icon: `/api/icon?size=64&n=${n}`, apple: `/api/icon?size=180&n=${n}` },
    appleWebApp: { capable: true, title: name, statusBarStyle: "black-translucent" },
    robots: { index: false, follow: false },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#101a14",
};

export default async function RootLayout({ children }) {
  const name = await getName();
  const design = await getDesign();
  return (
    <html lang="de-AT" suppressHydrationWarning data-design={design || undefined} data-design-pref={design || undefined} data-app-name={name} data-old-names={OLD_NAMES.join(",")} style={{ "--app-name": JSON.stringify(name.toUpperCase()) }}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&family=Manrope:wght@400;500;600;700;800&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
