import { NextRequest, NextResponse } from "next/server";
import { isValidMerchantSession, merchantSessionCookie } from "@/lib/merchant-session";

export const dynamic = "force-dynamic";

function backendConfig() {
  const base = process.env.BACKEND_API_URL?.replace(/\/$/, "");
  const apiKey = process.env.MERCHANT_API_KEY;
  if (!base || !apiKey) return null;
  return { base, apiKey };
}

async function proxy(request: NextRequest, method: "GET" | "POST") {
  if (!isValidMerchantSession(request.cookies.get(merchantSessionCookie)?.value, process.env.DASHBOARD_SESSION_SECRET)) {
    return NextResponse.json({ message: "Sign in to access merchant payment links." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const config = backendConfig();
  if (!config) {
    return NextResponse.json(
      { message: "Merchant API is not configured. Set BACKEND_API_URL and MERCHANT_API_KEY on the server." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const body = method === "POST" ? await request.text() : undefined;
    const response = await fetch(config.base + "/payment-links", {
      method,
      headers: {
        Authorization: "Bearer " + config.apiKey,
        ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const payload = await response.json().catch(() => ({ message: "The payment service returned an invalid response." }));
    return NextResponse.json(payload, {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { message: "The payment service is temporarily unavailable. Try again shortly." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function GET(request: NextRequest) {
  return proxy(request, "GET");
}

export async function POST(request: NextRequest) {
  return proxy(request, "POST");
}
