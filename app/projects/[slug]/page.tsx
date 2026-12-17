import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { getContent } from "@/lib/content";
import { withSlugs } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

async function find({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const c = await getContent();
  const projects = withSlugs(c.projects);
  const at = projects.findIndex((p) => p.slug === slug);
  return at < 0 ? null : { c, p: projects[at], next: projects.length > 1 ? projects[(at + 1) % projects.length] : null };
}

export async function generateStaticParams() {
  return withSlugs((await getContent()).projects).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const f = await find(props);
  if (!f) return {};
  return {
    title: f.p.title,
    description: f.p.summary,
    alternates: { canonical: `/projects/${f.p.slug}` },
    openGraph: { title: f.p.title, description: f.p.summary, ...(f.p.image && { images: [f.p.image] }) },
  };
}

export default async function ProjectPage(props: Props) {
  const f = await find(props);
  if (!f) notFound();
  const { c, p, next } = f;
  return (
    <>
      <Header name={c.profile.name} nav={c.sections.filter((s) => s.nav)} resume={c.profile.resume} home="/" />
      <main className="wrap py-14 lg:py-20">
        <p className="mb-8"><a className="link font-semibold" href="/#projects">All projects</a></p>
        <h1 className="narrow-type max-w-[18ch] text-[clamp(2.8rem,1.6rem+5vw,5.4rem)]">{p.title}</h1>
        <p className="mt-6 max-w-[52ch] text-xl leading-relaxed lg:text-2xl">{p.summary}</p>
        {(p.demo || p.github) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {p.demo && <a className="btn btn-main" href={p.demo} target="_blank" rel="noopener noreferrer">Open the app</a>}
            {p.github && <a className="btn btn-line" href={p.github} target="_blank" rel="noopener noreferrer">Code on GitHub</a>}
          </div>
        )}
        {p.image && <img src={p.image} alt={`Screenshot of ${p.title}`} className="mt-14 w-full rounded-xl border border-line" />}
        <div className="mt-14 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {p.points.length > 0 && (
            <div>
              <h2 className="text-2xl font-semibold">What I did</h2>
              <ul className="mt-5 max-w-[60ch] list-disc space-y-3 pl-5 text-lg marker:text-soft">{p.points.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </div>
          )}
          <dl className="flex flex-col gap-6">
            {p.tech.length > 0 && <div><dt className="font-semibold">Built with</dt><dd className="mt-1 text-soft">{p.tech.join(", ")}</dd></div>}
            {p.category && <div><dt className="font-semibold">Type</dt><dd className="mt-1 text-soft">{p.category}</dd></div>}
            {p.context && <div><dt className="font-semibold">Background</dt><dd className="mt-1 text-soft">{p.context}</dd></div>}
          </dl>
        </div>
        {next && (
          <p className="mt-20 border-t border-line pt-8 text-soft">
            Next project
            <a href={`/projects/${next.slug}`} className="mt-1 block text-2xl font-semibold text-ink hover:underline hover:underline-offset-4">{next.title}</a>
          </p>
        )}
      </main>
    </>
  );
}
