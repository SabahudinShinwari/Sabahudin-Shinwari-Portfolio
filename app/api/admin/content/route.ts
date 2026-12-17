import { revalidatePath, revalidateTag } from "next/cache";
import { guard } from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/content";
import { contentSchema } from "@/lib/schema";
import { canSave, loadLatest, saveContent } from "@/lib/store";

export async function PUT(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  if (!canSave()) return Response.json({ error: "Connect a Blob store in Vercel before publishing." }, { status: 503 });

  const raw = await req.text();
  if (raw.length > 1_000_000) return Response.json({ error: "That is too much text to publish at once." }, { status: 413 });
  let body: { content?: unknown; base?: unknown; force?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "The changes could not be read." }, { status: 400 });
  }

  const parsed = contentSchema.safeParse(body?.content);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return Response.json({ error: issue.message, path: issue.path }, { status: 400 });
  }
  try {
    const current = await loadLatest().catch((e) => {
      if (body.force === true) return null;
      throw e;
    });
    if (current && current.version !== body.base && body.force !== true)
      return Response.json({ error: "The site was changed in another tab or device.", conflict: true }, { status: 409 });
    const version = await saveContent(parsed.data);
    revalidateTag(CONTENT_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return Response.json({ version, content: parsed.data });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Storage did not answer, so nothing was published. Try again in a minute." }, { status: 502 });
  }
}
