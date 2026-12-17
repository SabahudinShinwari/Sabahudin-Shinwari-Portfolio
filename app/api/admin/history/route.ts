import { guard } from "@/lib/auth";
import { listVersions, loadVersion } from "@/lib/store";

export async function GET(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const version = new URL(req.url).searchParams.get("version");
  try {
    if (!version) return Response.json({ versions: await listVersions() });
    const found = await loadVersion(version);
    return found ? Response.json(found) : Response.json({ error: "That version no longer exists." }, { status: 404 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Earlier versions could not be loaded. Try again in a minute." }, { status: 502 });
  }
}
