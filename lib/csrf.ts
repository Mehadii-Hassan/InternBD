import { cookies } from "next/headers";
import crypto from "crypto";

const CSRF_COOKIE_NAME = "csrf_token";
const CSRF_HEADER_NAME = "x-csrf-token";

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export async function setCsrfToken(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24, // 24 hours
    path: "/",
  });
}

export async function getCsrfToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("csrf_token")?.value;
}

export async function validateCsrfToken(token: string | undefined): Promise<boolean> {
  const storedToken = await getCsrfToken();
  if (!storedToken || !token) return false;
  return crypto.timingSafeEqual(
    Buffer.from(storedToken),
    Buffer.from(token)
  );
}

export async function clearCsrfToken() {
  const cookieStore = await cookies();
  cookieStore.delete(CSRF_COOKIE_NAME);
}

export async function getCsrfTokenHeader(): Promise<string | undefined> {
  const token = await getCsrfToken();
  if (token) {
    return token;
  }
  return undefined;
}