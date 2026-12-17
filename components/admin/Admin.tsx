"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import blankContent from "@/content/blank.json";
import { Site } from "@/components/site/Site";
import { contentSchema, PALETTES, publicContent, type Content } from "@/lib/schema";
import type { Saved, VersionInfo } from "@/lib/store";
import { FieldInput, ListEditor, Move, moved, type Field, type Row } from "./fields";

const entryFields: Field[] = [
  { key: "title", label: "Title", placeholder: "Data Science Intern" },
  { key: "org", label: "Organisation" },
  { key: "place", label: "Place" },
  { key: "date", label: "Dates", placeholder: "Jan 2027 to Mar 2027" },
  { key: "points", label: "What you did", type: "lines", help: "One point per line." },
  { key: "link", label: "Link", type: "link" },
];
const entryBlank = { title: "", org: "", place: "", date: "", points: [], link: "", visible: true };
const proofFields: Field[] = [
  { key: "title", label: "Title" },
  { key: "org", label: "Given by" },
  { key: "date", label: "Date", placeholder: "Oct 2026" },
  { key: "image", label: "Picture of the certificate", type: "image", help: "Everyone can see this. Leave out documents with ID or passport numbers." },
  { key: "link", label: "Link to verify it", type: "link" },
];
const proofBlank = { title: "", org: "", date: "", image: "", link: "", visible: true };

type ListKey = "projects" | "skills" | "research" | "experience" | "education" | "volunteering" | "awards" | "certificates" | "languages";
const lists: Record<ListKey, { name: string; noun: string; help?: string; fields: Field[]; blank: Row; titleKey?: string; subtitle: (r: Row) => string }> = {
  projects: {
    name: "Projects", noun: "project", help: "Each project also gets its own page that can appear on Google.",
    fields: [
      { key: "title", label: "Project name" },
      { key: "summary", label: "One-sentence summary", type: "area" },
      { key: "category", label: "Type", help: "Projects with the same type share a colour and a filter button." },
      { key: "points", label: "What you did", type: "lines", help: "One point per line." },
      { key: "tech", label: "Tools used", type: "tags", help: "Separate with commas." },
      { key: "image", label: "Screenshot", type: "image", help: "A wide picture looks best." },
      { key: "demo", label: "Link to the live app", type: "link" },
      { key: "github", label: "Link to the code", type: "link" },
      { key: "context", label: "Background", placeholder: "University coursework" },
      { key: "featured", label: "Show large at the top", type: "toggle" },
    ],
    blank: { title: "", category: "", context: "", summary: "", points: [], tech: [], image: "", github: "", demo: "", featured: false, visible: true },
    subtitle: (r) => [r.category, r.featured && "shown large"].filter(Boolean).join(", "),
  },
  skills: {
    name: "Skills", noun: "skill group", help: "The first six groups appear as coloured dots around your photo.", titleKey: "name",
    fields: [{ key: "name", label: "Group name" }, { key: "items", label: "Skills", type: "tags", help: "Separate with commas." }],
    blank: { name: "", items: [] }, subtitle: (r) => (r.items as string[]).join(", "),
  },
  research: {
    name: "Research", noun: "paper",
    fields: [
      { key: "title", label: "Title" }, { key: "kind", label: "Type", placeholder: "Systematic literature review" },
      { key: "venue", label: "Presented at or published in" }, { key: "date", label: "Date" }, { key: "place", label: "Place" },
      { key: "authors", label: "Authors", help: "Written like A. Lastname, your name is shown in bold." },
      { key: "summary", label: "Your part or a short summary", type: "area" },
      { key: "image", label: "Picture or certificate", type: "image" }, { key: "link", label: "Link to the paper", type: "link" },
    ],
    blank: { title: "", kind: "", venue: "", date: "", place: "", authors: "", summary: "", image: "", link: "", visible: true },
    subtitle: (r) => String(r.venue),
  },
  experience: { name: "Work experience", noun: "job", fields: entryFields, blank: entryBlank, subtitle: (r) => [r.org, r.date].filter(Boolean).join(", ") },
  education: { name: "Education", noun: "course", fields: entryFields, blank: entryBlank, subtitle: (r) => [r.org, r.date].filter(Boolean).join(", ") },
  volunteering: { name: "Volunteering", noun: "role", fields: entryFields, blank: entryBlank, subtitle: (r) => [r.org, r.date].filter(Boolean).join(", ") },
  awards: { name: "Awards", noun: "award", fields: proofFields, blank: proofBlank, subtitle: (r) => [r.org, r.date].filter(Boolean).join(", ") },
  certificates: { name: "Certificates", noun: "certificate", fields: proofFields, blank: proofBlank, subtitle: (r) => [r.org, r.date].filter(Boolean).join(", ") },
  languages: { name: "Languages", noun: "language", titleKey: "name", fields: [{ key: "name", label: "Language" }, { key: "level", label: "Level", placeholder: "Professional" }], blank: { name: "", level: "" }, subtitle: (r) => String(r.level) },
};
const customFields: Field[] = [
  { key: "title", label: "Title" }, { key: "org", label: "Line under the title" }, { key: "date", label: "Date" },
  { key: "text", label: "Text", type: "area" }, { key: "image", label: "Picture", type: "image" }, { key: "link", label: "Link", type: "link" },
];

const areas = [
  { id: "profile", name: "Profile" }, { id: "layout", name: "Sections and order" },
  ...(Object.keys(lists) as ListKey[]).map((id) => ({ id, name: lists[id].name })),
  { id: "extra", name: "Extra sections" }, { id: "text", name: "About, contact and demo" },
  { id: "look", name: "Colours" }, { id: "google", name: "Google" }, { id: "backup", name: "Backup and history" },
];
const paletteNames: Record<(typeof PALETTES)[number], string> = { navy: "Navy", forest: "Forest", plum: "Plum", graphite: "Graphite" };

type Note = { text: string; kind: "good" | "bad"; undo?: () => void };

export function Admin({ saved, canSave, origin }: { saved: Saved; canSave: boolean; origin: string }) {
  const [draft, setDraft] = useState<Content>(saved.content);
  const [base, setBase] = useState(saved.version);
  const [published, setPublished] = useState(() => JSON.stringify(saved.content));
  const [area, setArea] = useState("profile");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [conflict, setConflict] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const changed = JSON.stringify(draft) !== published;

  useEffect(() => {
    if (!changed) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", stay);
    return () => removeEventListener("beforeunload", stay);
  }, [changed]);

  useEffect(() => {
    if (!note || note.kind === "bad") return;
    const t = setTimeout(() => setNote(null), note.undo ? 9000 : 5000);
    return () => clearTimeout(t);
  }, [note]);

  const set = useCallback(<K extends keyof Content>(key: K, value: Content[K]) => setDraft((d) => ({ ...d, [key]: value })), []);
  const patch = <K extends "profile" | "about" | "contact" | "lab" | "look" | "seo">(key: K, field: string, value: unknown) =>
    setDraft((d) => ({ ...d, [key]: { ...d[key], [field]: value } }));
  const onDelete = (name: string, undo: () => void) => setNote({ text: `Deleted ${name}.`, kind: "good", undo });
  /** Swaps in a whole new draft, for example from a backup. */
  const replace = (c: Content, text: string) => {
    const before = draft;
    setDraft(c);
    setEpoch((n) => n + 1);
    setNote({ text, kind: "good", undo: () => { setDraft(before); setEpoch((n) => n + 1); } });
  };

  const publish = async (force = false) => {
    setBusy(true);
    setNote(null);
    setConflict(false);
    const sent = JSON.stringify(draft);
    try {
      const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: draft, base, force }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setBase(data.version);
        // Keep anything typed while the request was on its way.
        setDraft((now) => (JSON.stringify(now) === sent ? data.content : now));
        setPublished(JSON.stringify(data.content));
        setNote({ text: "Published. Your site is up to date.", kind: "good" });
      } else if (data.conflict) setConflict(true);
      else setNote({ text: describe(data, draft), kind: "bad" });
    } catch {
      setNote({ text: "No connection, so nothing was published. Your changes are still here.", kind: "bad" });
    }
    setBusy(false);
  };

  const signOut = async () => {
    if (changed && !confirm("You have changes that are not published. Sign out and lose them?")) return;
    const res = await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    if (!res?.ok) return setNote({ text: "Could not sign out. Check your internet and try again.", kind: "bad" });
    setPublished(JSON.stringify(draft));
    setTimeout(() => location.reload(), 0);
  };
  const go = (id: string) => {
    setArea(id);
    requestAnimationFrame(() => { heading.current?.focus(); scrollTo({ top: 0 }); });
  };

  return (
    <div className="min-h-svh">
      <div className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 max-w-[84rem] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2.5">
          <p><span className="font-semibold">Portfolio dashboard</span><span className="block text-[0.95rem] text-soft" aria-live="polite">{changed ? "You have unpublished changes" : "Everything is published"}</span></p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-line" aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? "Back to editing" : "Preview"}</button>
            <button className="btn btn-main" disabled={!changed || busy || !canSave} onClick={() => publish()}>{busy ? "Publishing" : "Publish"}</button>
          </div>
        </div>
      </div>

      {!canSave && (
        <div className="border-b border-line bg-ground px-5 py-4">
          <p className="mx-auto max-w-[81.5rem]"><strong>Publishing is off until storage is connected.</strong> In Vercel, open your project, then Storage, create a Blob store with public access, connect it to this project, and redeploy.</p>
        </div>
      )}
      {conflict && (
        <div role="alert" className="border-b border-line px-5 py-4">
          <div className="mx-auto flex max-w-[81.5rem] flex-wrap items-center gap-4">
            <p className="flex-1 basis-72"><strong>The site was changed in another tab or device.</strong> Publishing now replaces that version. You can still restore it from the history.</p>
            <button className="btn btn-line" onClick={() => publish(true)}>Publish mine anyway</button>
            <button className="btn btn-line" onClick={() => setConflict(false)}>Cancel</button>
          </div>
        </div>
      )}

      {preview ? (
        <Preview draft={draft} />
      ) : (
        <div className="mx-auto grid max-w-[84rem] gap-x-12 gap-y-6 px-5 py-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <div>
            <label className="block font-semibold lg:hidden">
              Edit
              <select aria-label="Edit" value={area} onChange={(e) => setArea(e.target.value)} className="mt-1.5 block w-full rounded-lg border-[1.5px] border-line bg-surface px-3 py-3 font-normal">
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <nav aria-label="Dashboard" className="sticky top-24 hidden flex-col lg:flex">
              {areas.map((a) => (
                <button key={a.id} aria-current={area === a.id ? "page" : undefined} onClick={() => go(a.id)} className={`rounded-lg px-3 py-2 text-left ${area === a.id ? "bg-surface font-semibold" : "text-soft hover:text-ink"}`}>{a.name}</button>
              ))}
              <div className="mt-4 flex flex-col gap-1 border-t border-line pt-4">
                <a href="/" target="_blank" className="rounded-lg px-3 py-2 text-soft hover:text-ink">View the site</a>
                <button onClick={signOut} className="rounded-lg px-3 py-2 text-left text-soft hover:text-ink">Sign out</button>
              </div>
            </nav>
          </div>
          <main className="min-w-0 max-w-[52rem] pb-28">
            <h1 ref={heading} tabIndex={-1} className="narrow-type mb-6 text-5xl outline-none">{areas.find((a) => a.id === area)!.name}</h1>
            <div key={`${area}-${epoch}`}>{panel()}</div>
            <div className="mt-14 flex gap-6 border-t border-line pt-6 lg:hidden">
              <a href="/" target="_blank" className="link">View the site</a>
              <button onClick={signOut} className="link">Sign out</button>
            </div>
          </main>
        </div>
      )}

      {note && (
        <div role={note.kind === "bad" ? "alert" : "status"} className="fixed inset-x-4 bottom-5 z-50 mx-auto flex max-w-xl items-center justify-between gap-5 rounded-xl border-2 border-ink bg-surface px-5 py-3.5">
          <span>{note.text}</span>
          <span className="flex shrink-0 gap-5 font-semibold">
            {note.undo && <button className="link" onClick={() => { note.undo!(); setNote(null); }}>Undo</button>}
            <button className="link" onClick={() => setNote(null)}>Close</button>
          </span>
        </div>
      )}
    </div>
  );

  function panel() {
    if (area in lists) {
      const key = area as ListKey;
      const l = lists[key];
      return (
        <>
          {l.help && <p className="mb-6 text-soft">{l.help}</p>}
          <ListEditor noun={l.noun} fields={l.fields} blank={l.blank} titleKey={l.titleKey} subtitle={l.subtitle} items={draft[key] as Row[]} onChange={(v) => set(key, v as never)} onDelete={onDelete} />
        </>
      );
    }
    if (area === "profile") return <Form onChange={(k, v) => patch("profile", k, v)} value={draft.profile} fields={[
      { key: "name", label: "Full name" }, { key: "headline", label: "Headline", help: "One line under your name." },
      { key: "intro", label: "Introduction", type: "area" }, { key: "photo", label: "Photo", type: "image", help: "A square photo with your face near the top works best." },
      { key: "location", label: "Location" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" },
      { key: "showPhone", label: "Show my phone number on the site", type: "toggle", help: "Anyone can see it, including people who send spam." },
      { key: "linkedin", label: "LinkedIn", type: "link" }, { key: "github", label: "GitHub", type: "link" },
      { key: "resume", label: "Resume", type: "file" }, { key: "cv", label: "Full CV", type: "file", help: "Everyone can download these files. Remove other people's contact details first." },
    ]} />;
    if (area === "text") return <div className="flex flex-col gap-12">
      <Group title="About"><Form value={draft.about} onChange={(k, v) => patch("about", k, v)} fields={[{ key: "text", label: "Text", type: "area", help: "Leave an empty line to start a new paragraph." }]} /></Group>
      <Group title="Contact"><Form value={draft.contact} onChange={(k, v) => patch("contact", k, v)} fields={[{ key: "heading", label: "Heading" }, { key: "text", label: "Text", type: "area" }]} /></Group>
      <Group title="K-Means demo"><Form value={draft.lab} onChange={(k, v) => patch("lab", k, v)} fields={[{ key: "intro", label: "Introduction", type: "area" }, { key: "note", label: "Note beside the demo", type: "area" }]} /></Group>
    </div>;
    if (area === "layout") return <Sections draft={draft} set={set} />;
    if (area === "extra") return <Extras draft={draft} setDraft={setDraft} onDelete={onDelete} />;
    if (area === "look") return <Look draft={draft} patch={(k, v) => patch("look", k, v)} />;
    if (area === "google") return <>
      <Form value={draft.seo} onChange={(k, v) => patch("seo", k, v)} fields={[
        { key: "title", label: "Title on Google", help: `Include your full name. ${draft.seo.title.length} of about 60 characters used.` },
        { key: "description", label: "Description on Google", type: "area", help: `${draft.seo.description.length} of about 160 characters used. Google may choose its own text.` },
        { key: "googleVerification", label: "Google verification code", help: "Paste the HTML tag that Google Search Console gives you." },
      ]} />
      <div className="mt-12 border-t border-line pt-8">
        <h2 className="text-2xl font-semibold">How to appear when people search your name</h2>
        <ol className="mt-4 list-decimal space-y-2.5 pl-5">
          <li>Open <a className="link" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Google Search Console</a> and sign in.</li>
          <li>Add a property of the type URL prefix: <strong className="break-all">{origin}</strong></li>
          <li>Choose HTML tag, copy it, paste it above and publish. Then press Verify in Google.</li>
          <li>Open Sitemaps in Google and submit <strong>sitemap.xml</strong>.</li>
          <li>Add your site address to your LinkedIn and GitHub profiles.</li>
        </ol>
        <p className="mt-4 text-soft">It can take days or weeks to appear, and Google decides the position.</p>
      </div>
    </>;
    return <Backup draft={draft} base={base} replace={replace} fail={(text) => setNote({ text, kind: "bad" })} />;
  }
}

/** Turns a validation problem into a sentence that says where to look. */
function describe(data: { error?: string; path?: (string | number)[] }, draft: Content) {
  const [key, index] = data.path ?? [];
  const where = areas.find((a) => a.id === key)?.name ?? (key === "seo" ? "Google" : key === "custom" ? "Extra sections" : undefined);
  const item = typeof index === "number" ? (draft[key as "projects"]?.[index] as Row | undefined) : undefined;
  const name = item?.title || item?.name;
  return `${data.error ?? "Something went wrong, so nothing was published. Try again."}${where ? ` Look in ${where}${name ? `, ${name}` : ""}.` : ""}`;
}

function Preview({ draft }: { draft: Content }) {
  const parsed = contentSchema.safeParse(draft);
  if (!parsed.success) {
    return <p className="mx-auto max-w-2xl px-5 py-20 text-lg">The preview is not available yet. {describe({ error: parsed.error.issues[0].message, path: parsed.error.issues[0].path as (string | number)[] }, draft)}</p>;
  }
  const c = publicContent(parsed.data);
  // Links to project pages would leave the dashboard, so only outside links work here.
  const keep = (e: React.MouseEvent) => {
    const href = (e.target as HTMLElement).closest("a")?.getAttribute("href") ?? "";
    if (href.startsWith("/projects/")) e.preventDefault();
  };
  return <div data-mode={c.look.mode} data-palette={c.look.palette} onClickCapture={keep} className="bg-ground text-ink"><Site content={c} /></div>;
}

function Form({ fields, value, onChange }: { fields: Field[]; value: Row; onChange: (key: string, v: unknown) => void }) {
  return <div className="flex flex-col gap-7">{fields.map((f) => <FieldInput key={f.key} field={f} value={value[f.key]} onChange={(v) => onChange(f.key, v)} />)}</div>;
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2 className="mb-4 text-2xl font-semibold">{title}</h2>{children}</section>;

function Sections({ draft, set }: { draft: Content; set: <K extends keyof Content>(k: K, v: Content[K]) => void }) {
  const s = draft.sections;
  const change = (i: number, p: Partial<Content["sections"][number]>) => set("sections", s.map((x, n) => (n === i ? { ...x, ...p } : x)));
  return (
    <>
      <p className="mb-6 text-soft">Rename sections, change their order, or hide them. Hidden sections keep their content.</p>
      <ul className="flex flex-col gap-3">
        {s.map((x, i) => (
          <li key={x.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-line bg-surface p-3">
            <input aria-label={`Section title, currently ${x.title}`} value={x.title} onChange={(e) => change(i, { title: e.target.value })} className={`min-w-0 flex-1 basis-56 rounded-lg border-[1.5px] border-line bg-ground px-3 py-2 ${x.visible ? "" : "text-soft"}`} />
            <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={x.visible} onChange={(e) => change(i, { visible: e.target.checked })} className="size-5 accent-ink" aria-label={`Show ${x.title}`} /> Show</label>
            <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={x.nav} onChange={(e) => change(i, { nav: e.target.checked })} className="size-5 accent-ink" aria-label={`Put ${x.title} in the menu`} /> In menu</label>
            <span className="flex"><Move name={x.title} index={i} count={s.length} move={(to) => set("sections", moved(s, i, to))} /></span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Extras({ draft, setDraft, onDelete }: { draft: Content; setDraft: React.Dispatch<React.SetStateAction<Content>>; onDelete: (n: string, undo: () => void) => void }) {
  const add = () => {
    const id = `extra-${Date.now().toString(36)}`;
    setDraft((d) => ({ ...d, custom: [...d.custom, { id, intro: "", items: [] }], sections: [...d.sections, { id, title: "New section", visible: true, nav: false }] }));
  };
  return (
    <>
      <p className="mb-6 text-soft">Make a section for anything else, such as blog posts, talks or hobbies.</p>
      <button className="btn btn-main" onClick={add} disabled={draft.custom.length >= 12}>Add section</button>
      <div className="mt-10 flex flex-col gap-14">
        {draft.custom.map((x) => {
          const title = draft.sections.find((s) => s.id === x.id)?.title ?? "";
          const change = (p: Partial<typeof x>) => setDraft((d) => ({ ...d, custom: d.custom.map((y) => (y.id === x.id ? { ...y, ...p } : y)) }));
          return (
            <section key={x.id} className="border-t border-line pt-8">
              <div className="mb-7 flex flex-col gap-7">
                <FieldInput field={{ key: "title", label: "Section title" }} value={title} onChange={(v) => setDraft((d) => ({ ...d, sections: d.sections.map((s) => (s.id === x.id ? { ...s, title: String(v) } : s)) }))} />
                <FieldInput field={{ key: "intro", label: "Introduction", type: "area" }} value={x.intro} onChange={(v) => change({ intro: String(v) })} />
              </div>
              <ListEditor noun="item" fields={customFields} blank={{ title: "", org: "", date: "", text: "", image: "", link: "" }} items={x.items as Row[]} subtitle={(r) => String(r.org)} onChange={(v) => change({ items: v as typeof x.items })} onDelete={onDelete} />
              <button className="btn btn-line mt-6 text-g3" onClick={() => { const before = draft; setDraft((d) => ({ ...d, custom: d.custom.filter((y) => y.id !== x.id), sections: d.sections.filter((s) => s.id !== x.id) })); onDelete(title || "section", () => setDraft(before)); }}>Delete this section</button>
            </section>
          );
        })}
      </div>
    </>
  );
}

function Look({ draft, patch }: { draft: Content; patch: (k: string, v: unknown) => void }) {
  return (
    <div className="flex flex-col gap-10">
      <fieldset>
        <legend className="mb-3 font-semibold">Colours</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {PALETTES.map((p) => (
            <label key={p} data-palette={p} data-mode={draft.look.mode} className="cursor-pointer rounded-xl border-[3px] border-line bg-ground p-5 text-ink has-checked:border-g4">
              <span className="flex items-center gap-3 font-semibold"><input type="radio" name="palette" checked={draft.look.palette === p} onChange={() => patch("palette", p)} className="size-5 accent-ink" />{paletteNames[p]}</span>
              <span className="mt-5 flex gap-2.5">{[1, 2, 3, 4, 5, 6].map((n) => <span key={n} className="size-6 rounded-full" style={{ background: `var(--g${n})` }} />)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-semibold">First view</legend>
        <div className="flex flex-wrap gap-7">
          {(["dark", "light"] as const).map((m) => <label key={m} className="flex min-h-11 items-center gap-2.5"><input type="radio" name="mode" checked={draft.look.mode === m} onChange={() => patch("mode", m)} className="size-5 accent-ink" />{m === "dark" ? "Dark" : "Light"}</label>)}
        </div>
        <p className="mt-1 text-[0.95rem] text-soft">Visitors can switch with the button in the menu bar.</p>
      </fieldset>
    </div>
  );
}

function Backup({ draft, base, replace, fail }: { draft: Content; base: string; replace: (c: Content, text: string) => void; fail: (t: string) => void }) {
  const [versions, setVersions] = useState<VersionInfo[] | null>(null);
  const [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/admin/history")
      .then(async (r) => ({ ok: r.ok, data: await r.json() }))
      .then(({ ok, data }) => { if (live) ok ? setVersions(data.versions) : setError(data.error); })
      .catch(() => { if (live) setError("Earlier versions could not be loaded. Check your internet and open this page again."); });
    return () => { live = false; };
  }, [base]);

  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }));
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const open = async (file: File) => {
    try {
      const parsed = contentSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) throw new Error();
      replace(parsed.data, "Backup loaded. Check it, then press Publish.");
    } catch {
      fail("This file is not a portfolio backup.");
    }
  };
  const restore = async (version: string) => {
    const res = await fetch(`/api/admin/history?version=${encodeURIComponent(version)}`).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok || !data) return fail(data?.error ?? "That version could not be loaded. Try again.");
    replace(data.content, "Earlier version loaded. Check it, then press Publish.");
  };

  return (
    <div className="flex flex-col gap-12">
      <Group title="Earlier versions">
        <p className="mb-4 text-soft">Each time you publish, the version is kept here. The newest 15 stay.</p>
        {error && <p role="alert" className="font-medium text-g3">{error}</p>}
        {!versions && !error && <p className="text-soft">Loading versions</p>}
        {versions && (
          <ul className="divide-y divide-line border-y border-line">
            {versions.map((v) => (
              <li key={v.version} className="flex min-h-16 items-center justify-between gap-4 py-2">
                <span>{new Date(v.savedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span>
                {v.version === base ? <span className="text-soft">On the site now</span> : <button className="btn btn-line" onClick={() => restore(v.version)}>Load</button>}
              </li>
            ))}
            <li className="flex min-h-16 items-center justify-between gap-4 py-2"><span>The version the site started with</span>{base === "original" ? <span className="text-soft">On the site now</span> : <button className="btn btn-line" onClick={() => restore("original")}>Load</button>}</li>
          </ul>
        )}
      </Group>
      <Group title="Backup file">
        <p className="mb-4 text-soft">Save all your text and settings to your computer, or load them again. Pictures and PDFs stay in storage.</p>
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-line" onClick={download}>Download backup</button>
          <button className="btn btn-line" onClick={() => picker.current?.click()}>Load backup</button>
          <input ref={picker} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void open(f); }} />
        </div>
      </Group>
      <Group title="Start fresh">
        <p className="mb-4 text-soft">Replaces everything with simple examples, ready for a new person to fill in. Nothing changes on the site until you publish.</p>
        <button className="btn btn-line" onClick={() => replace(contentSchema.parse(blankContent), "Examples loaded. Nothing is published yet.")}>Clear and use examples</button>
      </Group>
    </div>
  );
}
