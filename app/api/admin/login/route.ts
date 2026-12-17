import { checkPassword, clearFailures, passwordReady, recordFailure, sameOrigin, startSession, tooManyTries } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "This request came from another site." }, { status: 403 });
  if (!passwordReady()) return Response.json({ error: "Set ADMIN_PASSWORD first." }, { status: 503 });
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (tooManyTries(ip)) return Response.json({ error: "Too many wrong passwords. Try again in 15 minutes." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const attempt = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!checkPassword(attempt)) {
    recordFailure(ip);
    return Response.json({ error: "That password is not right." }, { status: 401 });
  }
  clearFailures(ip);
  await startSession();
  return Response.json({ ok: true });
}
