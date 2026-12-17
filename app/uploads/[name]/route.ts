import { readLocalUpload } from "@/lib/store";

const types: Record<string, string> = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", pdf: "application/pdf" };

/** Serves dashboard uploads when the site runs on your own computer. On Vercel they come from Blob. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const data = await readLocalUpload(name);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": types[name.split(".").pop()!], "Cache-Control": "public, max-age=3600" } });
}
