import { z } from "zod";

const text = (max: number) => z.string().trim().max(max).default("");
const flag = (value: boolean) => z.boolean().default(value);

/** Only web addresses and files on this site. Blocks javascript: and similar links. */
const link = z
  .string()
  .trim()
  .max(1000)
  .default("")
  .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v) || /^\/(?!\/)[^\s]*$/.test(v), {
    message: "Links must start with https:// and have no spaces.",
  });

const list = (max: number, items = 20) => z.array(z.string().trim().max(max)).max(items).default([]);

const entry = z.object({
  title: text(200),
  org: text(250),
  place: text(120),
  date: text(80),
  points: list(500),
  link,
  visible: flag(true),
});

const award = z.object({
  title: text(200),
  org: text(250),
  date: text(80),
  image: link,
  link,
  visible: flag(true),
});

const project = z.object({
  title: text(120),
  category: text(60),
  context: text(160),
  summary: text(400),
  points: list(500),
  tech: list(40, 30),
  image: link,
  github: link,
  demo: link,
  featured: flag(false),
  visible: flag(true),
});

const paper = z.object({
  title: text(300),
  kind: text(100),
  venue: text(250),
  date: text(80),
  place: text(120),
  authors: text(400),
  summary: text(1000),
  image: link,
  link,
  visible: flag(true),
});

const customItem = z.object({
  title: text(200),
  org: text(250),
  date: text(80),
  text: text(2000),
  image: link,
  link,
});

export const BUILT_IN = [
  "projects", "lab", "research", "about", "experience", "education",
  "skills", "awards", "certificates", "volunteering", "languages",
] as const;

const BUILT_IN_TITLES: Record<(typeof BUILT_IN)[number], string> = {
  projects: "Projects", lab: "Try K-Means yourself", research: "Research", about: "About",
  experience: "Work experience", education: "Education", skills: "Skills", awards: "Awards",
  certificates: "Certificates", volunteering: "Leadership and volunteering", languages: "Languages",
};

export const PALETTES = ["navy", "forest", "plum", "graphite"] as const;

const shape = z.object({
  profile: z.object({
    name: text(80),
    headline: text(160),
    intro: text(600),
    photo: link,
    location: text(120),
    email: z.string().trim().max(200).default("").refine((v) => v === "" || /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(v), {
      message: "Check the email address.",
    }),
    phone: z.string().trim().max(30).default("").refine((v) => /^[+\d\s()-]*$/.test(v), { message: "Check the phone number." }),
    showPhone: flag(false),
    github: link,
    linkedin: link,
    resume: link,
    cv: link,
  }),
  about: z.object({ text: text(4000) }),
  contact: z.object({ heading: text(160), text: text(600) }),
  lab: z.object({ intro: text(600), note: text(600) }),
  skills: z.array(z.object({ name: text(60), items: list(60, 40) })).max(20).default([]),
  projects: z.array(project).max(60).default([]),
  research: z.array(paper).max(60).default([]),
  experience: z.array(entry).max(60).default([]),
  education: z.array(entry).max(60).default([]),
  volunteering: z.array(entry).max(60).default([]),
  awards: z.array(award).max(100).default([]),
  certificates: z.array(award).max(100).default([]),
  languages: z.array(z.object({ name: text(60), level: text(60) })).max(30).default([]),
  custom: z
    .array(z.object({
      id: z.string().regex(/^extra-[a-z0-9]{1,24}$/),
      intro: text(1000),
      items: z.array(customItem).max(60).default([]),
    }))
    .max(12)
    .default([]),
  sections: z
    .array(z.object({ id: z.string().max(40), title: text(80), visible: flag(true), nav: flag(false) }))
    .max(40)
    .default([]),
  look: z.object({
    palette: z.enum(PALETTES).default("navy"),
    mode: z.enum(["dark", "light"]).default("dark"),
  }),
  seo: z.object({ title: text(120), description: text(320), googleVerification: text(200) }),
});

export type Content = z.infer<typeof shape>;

/** Keeps the section list in step with what actually exists: no duplicates, no orphans, nothing missing. */
function tidySections(c: Content): Content {
  const known = new Set<string>([...BUILT_IN, ...c.custom.map((x) => x.id)]);
  const seen = new Set<string>();
  const sections = c.sections.filter((s) => known.has(s.id) && !seen.has(s.id) && seen.add(s.id));
  for (const id of BUILT_IN) if (!seen.has(id)) sections.push({ id, title: BUILT_IN_TITLES[id], visible: false, nav: false });
  for (const x of c.custom) if (!seen.has(x.id)) sections.push({ id: x.id, title: "New section", visible: true, nav: false });
  return { ...c, sections };
}

export const contentSchema = shape.transform(tidySections);

/** What visitors receive: hidden items are removed, not just styled away. */
export function publicContent(c: Content): Content {
  const shown = new Set(c.sections.filter((s) => s.visible).map((s) => s.id));
  const pick = <T extends { visible: boolean }>(id: string, items: T[]) => (shown.has(id) ? items.filter((i) => i.visible) : []);
  return {
    ...c,
    profile: { ...c.profile, phone: c.profile.showPhone ? c.profile.phone : "" },
    about: shown.has("about") ? c.about : { text: "" },
    projects: pick("projects", c.projects),
    research: pick("research", c.research),
    experience: pick("experience", c.experience),
    education: pick("education", c.education),
    volunteering: pick("volunteering", c.volunteering),
    awards: pick("awards", c.awards),
    certificates: pick("certificates", c.certificates),
    languages: shown.has("languages") ? c.languages : [],
    custom: c.custom.filter((x) => shown.has(x.id)),
    sections: c.sections.filter((s) => s.visible),
  };
}

export function slugify(s: string) {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "project";
}

/** Projects with a stable, unique page address each. */
export function withSlugs(projects: Content["projects"]) {
  const used = new Map<string, number>();
  return projects.map((p) => {
    const base = slugify(p.title);
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    return { ...p, slug: n === 1 ? base : `${base}-${n}` };
  });
}
export type ProjectWithSlug = ReturnType<typeof withSlugs>[number];
