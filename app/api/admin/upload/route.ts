import { guard } from "@/lib/auth";
import { canSave, saveUpload } from "@/lib/store";

const MAX = 4 * 1024 * 1024;

/** Trusts the file's own first bytes, not its name. */
function detect(b: Buffer) {
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return ["webp", "image/webp"];
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ["png", "image/png"];
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ["jpg", "image/jpeg"];
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return ["pdf", "application/pdf"];
  return null;
}

export async function POST(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  if (!canSave()) return Response.json({ error: "Connect a Blob store in Vercel before uploading." }, { status: 503 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX + 10_000)
    return Response.json({ error: "Files must be smaller than 4 MB." }, { status: 413 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose a file first." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Files must be smaller than 4 MB." }, { status: 413 });
  const data = Buffer.from(await file.arrayBuffer());
  const kind = detect(data);
  if (!kind) return Response.json({ error: "Use a JPG, PNG, WebP or PDF file." }, { status: 415 });
  const base = file.name.replace(/\.[^.]*$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "file";
  try {
    return Response.json({ url: await saveUpload(`${base}.${kind[0]}`, data, kind[1]) });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Storage did not answer, so the file was not uploaded. Try again in a minute." }, { status: 502 });
  }
}
