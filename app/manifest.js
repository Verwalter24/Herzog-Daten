import { getName } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default async function manifest() {
  const name = await getName();
  return {
    id: "/",
    name,
    short_name: name,
    description: "Termine, Aufgaben, Zeit und Mail an einem Ort.",
    lang: "de-AT",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#101a14",
    theme_color: "#101a14",
    icons: [
      { src: `/api/icon?size=192&n=${encodeURIComponent(name)}`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `/api/icon?size=512&n=${encodeURIComponent(name)}`, sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  };
}
