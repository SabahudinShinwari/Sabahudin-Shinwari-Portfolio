import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "portfolio_admin";
const DAYS = 7;
export const MIN_PASSWORD = 12;

const password = () => process.env.ADMIN_PASSWORD ?? "";
export const passwordReady = () => password().length >= MIN_PASSWORD;

let cached: { from: string; key: Buffer } | null = null;
/** The signing key comes from the password, so changing the password signs everyone out. */
function key() {
  const from = password();
  if (cached?.from !== from) cached = { from, key: scryptSync(from, "portfolio-admin-session", 32) };
  return cached!.key;
}
const sign = (v: string) => createHmac("sha256", key()).update(v).digest();

export function checkPassword(attempt: string) {
  if (!passwordReady()) return false;
  return timingSafeEqual(scryptSync(attempt, "portfolio-admin-session", 32), key());
}

export async function startSession() {
  const expires = Date.now() + DAYS * 864e5;
  (await cookies()).set(COOKIE, `${expires}.${sign(String(expires)).toString("base64url")}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: Boolean(process.env.VERCEL),
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!passwordReady()) return false;
  const [expires, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !mac || !(Number(expires) > Date.now())) return false;
  const given = Buffer.from(mac, "base64url");
  const real = sign(expires);
  return given.length === real.length && timingSafeEqual(given, real);
}

/** Returns an error response unless the request comes from the signed-in dashboard on this site. */
export async function guard(req: Request): Promise<Response | null> {
  if (!sameOrigin(req)) return Response.json({ error: "This request came from another site." }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: "Your session ended. Sign in again." }, { status: 401 });
  return null;
}

export function sameOrigin(req: Request) {
  if (req.method === "GET") return true;
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return Boolean(origin) && new URL(origin!).host === host;
  } catch {
    return false;
  }
}

const tries = new Map<string, { n: number; until: number }>();
const LIMIT = 6;
const WAIT = 15 * 60e3;
/** Slows down password guessing. Each server keeps its own count. */
export function tooManyTries(ip: string) {
  const t = tries.get(ip);
  return Boolean(t && t.n >= LIMIT && t.until > Date.now());
}
export function recordFailure(ip: string) {
  if (tries.size > 5000) tries.clear();
  const t = tries.get(ip);
  tries.set(ip, { n: t && t.until > Date.now() ? t.n + 1 : 1, until: Date.now() + WAIT });
}
export function clearFailures(ip: string) {
  tries.delete(ip);
}
