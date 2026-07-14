import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "offer_decoder_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

// JWT_SECRET must be set in the environment. We throw early rather than
// silently signing tokens with an undefined secret.
function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set in the environment");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string) {
  // 10 salt rounds is a reasonable balance of security vs. server cost for this scale.
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export async function signSession(payload: { userId: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySession(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as { userId: string; email: string };
  } catch {
    // Expired, tampered, or malformed token — treat as "not logged in"
    // rather than throwing, so callers can just check for null.
    return null;
  }
}

// Sets the session cookie. httpOnly prevents JS (and therefore XSS payloads)
// from reading it; sameSite=lax mitigates CSRF for our form-based flows;
// secure=true in production ensures it's only sent over HTTPS.
export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

// Reads and verifies the current request's session, returning the logged-in
// user's id/email, or null if not authenticated. Use this at the top of any
// server component or route handler that needs to know "who is this?"
export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}
