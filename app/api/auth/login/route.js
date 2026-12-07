import { NextResponse } from "next/server";
import { authorizeUrl, baseUrl } from "@/lib/ms";
import { sign, randomToken } from "@/lib/crypto";
import { OAUTH, configStatus, getUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const cfg = configStatus();
  if (!cfg.ms || !cfg.secret) return NextResponse.redirect(baseUrl(req) + "/");
  const mode = new URL(req.url).searchParams.get("mode") === "connect" ? "connect" : "login";
  if (mode === "connect" && !(await getUser())) return NextResponse.redirect(baseUrl(req) + "/");
  const state = randomToken();
  const res = NextResponse.redirect(authorizeUrl(req, state));
  res.cookies.set(OAUTH, sign({ state, mode, exp: Date.now() + 600e3 }), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600,
  });
  return res;
}
