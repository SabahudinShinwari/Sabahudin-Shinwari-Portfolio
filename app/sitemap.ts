import type { MetadataRoute } from "next";
import { getContent, siteUrl } from "@/lib/content";
import { withSlugs } from "@/lib/schema";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl();
  const { projects } = await getContent();
  return [{ url, priority: 1 }, ...withSlugs(projects).map((p) => ({ url: `${url}/projects/${encodeURIComponent(p.slug)}`, priority: 0.6 }))];
}
