import { endSession, sameOrigin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "This request came from another site." }, { status: 403 });
  await endSession();
  return Response.json({ ok: true });
}
