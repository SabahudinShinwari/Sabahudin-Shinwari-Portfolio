import type { Metadata } from "next";
import { Loader } from "@/components/site/Loader";
import { Reveal } from "@/components/site/Reveal";
import { Site } from "@/components/site/Site";
import { getContent, siteUrl } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const c = await getContent();
  const p = c.profile;
  const url = siteUrl();
  // Tells search engines that this site is about a person, and which profiles are theirs.
  const person = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: p.name,
      url,
      description: p.intro || undefined,
      jobTitle: p.headline || undefined,
      image: p.photo ? new URL(p.photo, url).href : undefined,
      sameAs: [p.github, p.linkedin].filter(Boolean),
      knowsAbout: c.skills.flatMap((g) => g.items).slice(0, 30),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Loader />
      <Site content={c} />
      <Reveal />
    </>
  );
}
