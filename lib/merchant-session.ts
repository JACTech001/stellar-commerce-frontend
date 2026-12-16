import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "sc_merchant_session";
const SESSION_SECONDS = 8 * 60 * 60;

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createMerchantSession(secret: string, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(now / 1000) + SESSION_SECONDS })).toString("base64url");
  return payload + "." + signature(payload, secret);
}

export function isValidMerchantSession(token: string | undefined, secret: string | undefined, now = Date.now()) {
  if (!token || !secret || secret.length < 32) return false;
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra) return false;
  const expected = signature(payload, secret);
  const left = Buffer.from(supplied);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number };
    return typeof data.exp === "number" && data.exp > Math.floor(now / 1000);
  } catch {
    return false;
  }
}

export function credentialsMatch(username: string, password: string) {
  const expectedUsername = process.env.DASHBOARD_USERNAME;
  const expectedPassword = process.env.DASHBOARD_PASSWORD;
  if (!expectedUsername || !expectedPassword) return false;
  const compare = (provided: string, expected: string) => {
    const left = Buffer.from(provided);
    const right = Buffer.from(expected);
    return left.length === right.length && timingSafeEqual(left, right);
  };
  return compare(username, expectedUsername) && compare(password, expectedPassword);
}

export const merchantSessionCookie = COOKIE_NAME;
export const merchantSessionMaxAge = SESSION_SECONDS;
