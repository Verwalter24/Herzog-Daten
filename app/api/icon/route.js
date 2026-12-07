import { ImageResponse } from "next/og";
import { getName } from "@/lib/brand";

/** App-Symbol: Anfangsbuchstabe des App-Namens (lib/brand.js) auf hellgrüner Kachel. */
export async function GET(req) {
  const s = Math.min(1024, Math.max(32, Number(new URL(req.url).searchParams.get("size")) || 512));
  const letter = (await getName()).charAt(0).toUpperCase() || "V";
  return new ImageResponse(
    (
      <div style={{ width: s, height: s, display: "flex", alignItems: "center", justifyContent: "center", background: "#101a14" }}>
        <div style={{ width: s * 0.62, height: s * 0.62, borderRadius: s * 0.16, background: "#cdf38a", color: "#14200f",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.42, fontWeight: 800 }}>{letter}</div>
      </div>
    ),
    { width: s, height: s, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
