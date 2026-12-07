import { NextResponse } from "next/server";
import { baseUrl } from "@/lib/ms";
import { SESSION } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const res = NextResponse.redirect(baseUrl(req) + "/", 303);
  res.cookies.delete(SESSION);
  return res;
}
