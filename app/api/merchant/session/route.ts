import { NextRequest, NextResponse } from "next/server";
import {
  createMerchantSession,
  credentialsMatch,
  isValidMerchantSession,
  merchantSessionCookie,
  merchantSessionMaxAge,
} from "@/lib/merchant-session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const valid = isValidMerchantSession(
    request.cookies.get(merchantSessionCookie)?.value,
    process.env.DASHBOARD_SESSION_SECRET,
  );
  return NextResponse.json({ authenticated: valid }, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!process.env.DASHBOARD_SESSION_SECRET || process.env.DASHBOARD_SESSION_SECRET.length < 32) {
    return NextResponse.json({ message: "Dashboard session is not configured on the server." }, { status: 503 });
  }
  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid login request." }, { status: 400 });
  }
  if (typeof body.username !== "string" || typeof body.password !== "string" ||
      !credentialsMatch(body.username, body.password)) {
    return NextResponse.json({ message: "Invalid username or password." }, { status: 401 });
  }
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set({
    name: merchantSessionCookie,
    value: createMerchantSession(process.env.DASHBOARD_SESSION_SECRET),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: merchantSessionMaxAge,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: merchantSessionCookie,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
