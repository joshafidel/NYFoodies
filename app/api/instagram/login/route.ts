import { NextRequest, NextResponse } from "next/server";
import { igConfigured, redirectUri } from "@/lib/instagram";

export async function GET(req: NextRequest) {
  if (!igConfigured()) {
    return NextResponse.redirect(new URL("/settings?ig_error=not_configured", req.url));
  }
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID!,
    redirect_uri: redirectUri(req.nextUrl.origin),
    response_type: "code",
    scope: "instagram_business_basic",
    state,
  });
  const res = NextResponse.redirect(
    `https://www.instagram.com/oauth/authorize?${params.toString()}`
  );
  res.cookies.set("ig_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  return res;
}
