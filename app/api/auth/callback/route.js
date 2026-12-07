import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { baseUrl, redeemCode, profile, saveAccount } from "@/lib/ms";
import { sign, verify } from "@/lib/crypto";
import { OAUTH, SESSION, getUser, isAllowed, errMsg } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const u = new URL(req.url);
  const jar = await cookies();
  const st = verify(jar.get(OAUTH)?.value);
  const go = (path, fehler) => {
    const res = NextResponse.redirect(baseUrl(req) + (fehler ? "/?fehler=" + encodeURIComponent(fehler) : path));
    res.cookies.delete(OAUTH);
    return res;
  };
  if (u.searchParams.get("error"))
    return go("/", (u.searchParams.get("error_description") || "Anmeldung abgebrochen").split(/\r?\n/)[0].slice(0, 200));
  if (!st || st.state !== u.searchParams.get("state")) return go("/", "Anmeldung abgelaufen – bitte nochmal versuchen.");
  try {
    const t = await redeemCode(req, u.searchParams.get("code"));
    const p = await profile(t);
    if (st.mode === "login") {
      if (!isAllowed(p.email)) return go("/", p.email + " ist für Herzog nicht freigegeben.");
      await saveAccount(t, p);
      const res = go("/");
      res.cookies.set(SESSION, sign({ email: p.email, name: p.name, exp: Date.now() + 30 * 864e5 }), {
        httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 30 * 86400,
      });
      return res;
    }
    if (!(await getUser())) return go("/", "Bitte zuerst anmelden.");
    await saveAccount(t, p);
    return go("/#einstellungen");
  } catch (e) {
    return go("/", errMsg(e));
  }
}
