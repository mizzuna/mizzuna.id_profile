import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "mizzuna_session";

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ADMIN" | "USER";
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-mizzuna-jwt-secret-change-in-production");

  if (!secret) {
    throw new Error("JWT_SECRET wajib di-set pada mode production.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: AuthSession,
  remember = false,
): Promise<{ token: string; maxAge: number }> {
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  const token = await new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(remember ? "30d" : "24h")
    .sign(getSecretKey());

  return { token, maxAge };
}

export async function verifySessionToken(
  token: string,
): Promise<AuthSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    return {
      userId: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      role:
        payload.role === "SUPER_ADMIN" ||
        payload.role === "ADMIN" ||
        payload.role === "USER"
          ? payload.role
          : "USER",
    };
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
