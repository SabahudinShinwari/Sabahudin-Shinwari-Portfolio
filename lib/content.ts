import "server-only";
import { unstable_cache } from "next/cache";
import { publicContent, type Content } from "./schema";
import { loadLatest } from "./store";

export const CONTENT_TAG = "content";

/** Visitors get a cached copy. Publishing in the dashboard clears it straight away. */
export const getContent = unstable_cache(
  async (): Promise<Content> => publicContent((await loadLatest()).content),
  ["public-content"],
  { tags: [CONTENT_TAG] },
);

export function siteUrl() {
  const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!host) return "http://localhost:3000";
  return (host.startsWith("http") ? host : `https://${host}`).replace(/\/$/, "");
}
