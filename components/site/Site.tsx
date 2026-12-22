import type { ReactNode } from "react";
import { withSlugs, type Content } from "@/lib/schema";
import { Desk } from "./Desk";
import { Header } from "./Header";
import { Lab } from "./Lab";
import { Projects } from "./Projects";
import { Proof } from "./Proof";
import { SkillMap } from "./SkillMap";

/** The whole home page. The dashboard preview uses this same component, so the preview is exact. */
export function Site({ content: c }: { content: Content }) {
  const sections = c.sections.map((s) => ({ ...s, body: body(c, s.id) })).filter((s) => s.body);
  const p = c.profile;

  return (
    <div id="top">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-ground">Skip to content</a>
      <Header name={p.name} nav={sections.filter((s) => s.nav)} resume={p.resume} />
      <main id="main">
        <section className="wrap grid items-center gap-x-10 gap-y-12 pb-20 pt-12 lg:min-h-[calc(100svh-4.25rem)] lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:py-10">
          <div className="hero-text">
            <p className="hello narrow-type text-[clamp(1.9rem,1.2rem+2.6vw,3.1rem)]">Hi there, I am</p>
            <h1 className="light-text narrow-type mt-1 text-[clamp(3.4rem,1.6rem+7.4vw,7.2rem)]">{p.name}</h1>
            {p.headline && <p className="mt-6 max-w-[26ch] text-2xl font-medium leading-snug lg:text-[1.75rem]">{p.headline}</p>}
            {p.intro && <p className="mt-5 max-w-[54ch] text-lg text-soft">{p.intro}</p>}
            <div className="mt-9 flex flex-wrap gap-3">
              {p.email && <a href={`mailto:${p.email}`} className="btn btn-main">Email me</a>}
              {p.resume && <a href={p.resume} target="_blank" rel="noopener" className="btn btn-line">Resume</a>}
              {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-line">GitHub</a>}
              {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-line">LinkedIn</a>}
            </div>
          </div>
          <div className="hero-art mx-auto w-full max-w-[36rem] lg:max-w-none"><Desk /></div>
        </section>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className={`py-16 lg:py-24 ${s.id === "lab" || s.id === "research" ? "border-y border-line" : ""}`}>
            <div className="wrap">
              <h2 className="section-title mb-8 lg:mb-12" data-reveal="wipe">{s.title}</h2>
              <div data-reveal={MOVES[i % MOVES.length]}>{s.body}</div>
            </div>
          </section>
        ))}

        <Contact c={c} />
      </main>
    </div>
  );
}

/** Each part of the page comes in with its own movement. */
const MOVES = ["rise", "left", "zoom", "right", "tilt"];

function body(c: Content, id: string): ReactNode {
  switch (id) {
    case "projects": return c.projects.length ? <Projects projects={withSlugs(c.projects)} /> : null;
    case "lab": return <Lab intro={c.lab.intro} note={c.lab.note} />;
    case "research": return c.research.length ? <Research items={c.research} me={c.profile.name} /> : null;
    case "about": return <About c={c} />;
  
case "experience":
  return c.experience.length || c.volunteering.length ? (
    <ExperienceJourney
      items={[...c.experience, ...c.volunteering]}
      volunteerStart={c.experience.length}
    />
  ) : null;


case "education":
  return c.education.length ? <Timeline items={c.education} /> : null;

case "volunteering":
  return null;
    case "skills": return c.skills.length ? <Skills groups={c.skills} /> : null;
    case "awards": return c.awards.length ? <Proof items={c.awards} /> : null;
    case "certificates": return c.certificates.length ? <Proof items={c.certificates} grid /> : null;
    case "languages": return c.languages.length ? <Languages items={c.languages} /> : null;
    default: {
      const extra = c.custom.find((x) => x.id === id);
      return extra && (extra.intro || extra.items.length) ? <Extra section={extra} /> : null;
    }
  }
}

/** About text beside the portrait with the skill dots. */

function About({ c }: { c: Content }) {
  const p = c.profile;
  const mapped = c.skills.some((g) => g.items.length);

  if (!c.about.text && !mapped && !p.photo) return null;

  return (
    <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* Left: Profile picture and information */}
      <div className="flex flex-col items-center gap-4">
        {p.photo ? (
          <img
            src={p.photo}
            alt={`Portrait of ${p.name}`}
            className="h-56 w-56 rounded-full border-4 border-[var(--g2)] object-cover object-center shadow-xl"
          />
        ) : (
          <div className="flex h-56 w-56 items-center justify-center rounded-full border-4 border-[var(--g2)] bg-surface text-5xl font-bold">
            {p.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
          </div>
        )}

        {c.about.text && (
          <div className="w-full">
            <Prose text={c.about.text} />
          </div>
        )}
      </div>

      {/* Right: Interactive skill visualization */}
      {mapped && (
        <div className="mx-auto w-full max-w-[38rem]">
         <SkillMap skills={c.skills} />
        </div>
      )}
    </div>
  );
}

function Prose({ text }: { text: string }) {
  return (
    <div className="flex max-w-[62ch] flex-col gap-5 text-xl leading-relaxed">
      {text.split(/\n{2,}/).map((t, i) => <p key={i} className="whitespace-pre-line">{t}</p>)}
    </div>
  );
}

function Research({ items, me }: { items: Content["research"]; me: string }) {
  const words = me.split(/\s+/);
  const short = words.length > 1 ? `${words[0][0]}. ${words[words.length - 1]}` : me;
  return (
    <div className="flex flex-col gap-20">
      {items.map((r, i) => {
        const at = r.authors.indexOf(short);
        return (
          <article key={i} className={r.image ? "grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""}>
            <div>
              <h3 className="max-w-[30ch] text-[1.75rem] font-medium leading-[1.22] lg:text-[2.35rem]">{r.title}</h3>
              <dl className="mt-8 grid max-w-[46rem] gap-x-8 gap-y-3 sm:grid-cols-[8rem_1fr]">
                <Fact name="Type" value={r.kind} />
                <Fact name="Presented at" value={r.venue} />
                <Fact name="When" value={r.date} />
                <Fact name="Where" value={r.place} />
                <Fact name="Authors" value={at >= 0 ? <>{r.authors.slice(0, at)}<strong className="font-semibold">{short}</strong>{r.authors.slice(at + short.length)}</> : r.authors} />
              </dl>
              {r.summary && <p className="mt-6 max-w-[62ch]">{r.summary}</p>}
              {r.link && <p className="mt-5 font-semibold"><a className="link" href={r.link} target="_blank" rel="noopener noreferrer">Read the paper</a></p>}
            </div>
            {r.image && (
              <a href={r.image} target="_blank" rel="noopener" className="wiggle wiggle-big block overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-ink">
                <img src={r.image} alt={`Certificate for ${r.title}`} loading="lazy" className="w-full" />
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}

function Fact({ name, value }: { name: string; value: ReactNode }) {
  if (!value) return null;
  return <><dt className="text-soft">{name}</dt><dd className="-mt-2 sm:mt-0">{value}</dd></>;
}


function ExperienceJourney({
  items,
  volunteerStart,
}: {
  items: Content["experience"];
  volunteerStart: number;
}) {
  const colors = [
    "var(--g1)",
    "var(--g2)",
    "var(--g3)",
    "var(--g4)",
    "var(--g5)",
  ];

  const descriptions: Record<string, string> = {
    "Full Stack Development Intern":
      "Developed web applications, REST APIs, MySQL database integrations and user authentication systems.",

    "Secretary":
      "Managed official records, correspondence, student activities and community events.",

    "Facilitator, National Level STEM Carnival 2024":
      "Encouraged STEM learning and received a Certificate of Appreciation from the Ministry of Education Malaysia.",

    "Computer Operator and Administrative Officer":
      "Managed data entry, administrative records and supported community programmes.",

    "Volunteer Teacher":
      "Delivered lessons, supported students' learning and prepared educational materials.",
  };

  const positions = [
    [180, 24],
    [310, 112],
    [260, 260],
    [100, 260],
    [50, 112],
  ];

  return (
<div className="-mt-4 w-full rounded-2xl border border-line bg-surface p-4 sm:p-5">

      {/* Professional Journey Orbit */}
<div className="mx-auto mb-3 w-full max-w-[340px]">
        <svg
          viewBox="0 0 360 300"
          className="w-full"
          role="group"
          aria-label="Professional journey navigation"
        >
          <ellipse
            cx="180"
            cy="145"
            rx="145"
            ry="120"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.5"
            strokeDasharray="5 6"
          />

          <ellipse
            cx="180"
            cy="145"
            rx="90"
            ry="75"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.5"
          />

          {positions.slice(0, items.length).map(([x, y], i) => (
            <line
              key={`line-${i}`}
              x1="180"
              y1="145"
              x2={x}
              y2={y}
              stroke={colors[i % colors.length]}
              strokeWidth="1.5"
              opacity="0.45"
              strokeDasharray="4 5"
            />
          ))}

          <circle
  cx="180"
  cy="145"
  r="53"
  fill="var(--surface)"
  stroke="var(--g2)"
  strokeWidth="2"
/>

          <text
            x="180"
            y="130"
            textAnchor="middle"
            className="fill-ink"
            fontSize="12"
            fontWeight="700"
          >
            MY
          </text>

          <text
            x="180"
            y="147"
            textAnchor="middle"
            className="fill-ink"
            fontSize="11"
            fontWeight="700"
          >
            PROFESSIONAL
          </text>

          <text
            x="180"
            y="164"
            textAnchor="middle"
            className="fill-ink"
            fontSize="12"
            fontWeight="700"
          >
            JOURNEY
          </text>

          {positions.slice(0, items.length).map(([x, y], i) => (
            <a
              key={`node-${i}`}
              href={`#experience-card-${i}`}
              aria-label={items[i].title}
            >
              <circle
                cx={x}
                cy={y}
                r="19"
                fill={colors[i % colors.length]}
              />

              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fill="#142238"
                fontSize="12"
                fontWeight="700"
              >
                {String(i + 1).padStart(2, "0")}
              </text>
            </a>
          ))}
        </svg>
      </div>

      {/* Compact Experience Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((e, i) => {
          const color = colors[i % colors.length];
          const isVolunteer = i >= volunteerStart;

          return (
            <article
              id={`experience-card-${i}`}
              key={i}
              className="scroll-mt-24 rounded-xl border border-line bg-[var(--bg)] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
              style={{
                borderTopWidth: "2px",
                borderTopColor: color,
              }}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-xs font-bold"
                  style={{ color }}
                >
                  {String(i + 1).padStart(2, "0")} · {e.date}
                </span>

                <span
                  className="rounded-full border px-2 py-0.5 text-xs font-medium"
                  style={{
                    color,
                    borderColor: color,
                  }}
                >
                  {isVolunteer ? "Volunteer" : "Internship"}
                </span>
              </div>

              <h3 className="text-base font-semibold leading-snug">
                {e.title}
              </h3>

              <p className="mt-1 text-xs text-soft">
                {[e.org, isVolunteer ? "" : e.place]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <p className="mt-2 text-sm leading-relaxed text-soft">
                {descriptions[e.title] || e.points.join(" ")}
              </p>

              {e.link && (
                <a
                  className="link mt-2 inline-block text-xs font-semibold"
                  href={e.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open link
                </a>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}



function Timeline({
  items,
}: {
  items: Content["experience"];
}) {
  const colors = [
    "var(--g1)",
    "var(--g2)",
    "var(--g3)",
  ];

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7">

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">

        {/* LEFT: EDUCATION CARDS */}
        <div className="flex flex-col gap-4">
          {items.map((e, i) => {
            const color = colors[i % colors.length];

            return (
              <article
                key={i}
                className="rounded-xl border border-line bg-bg p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{
                  borderLeftWidth: "3px",
                  borderLeftColor: color,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-sm font-bold"
                    style={{ color }}
                  >
                    {e.date}
                  </span>

                  <span className="text-xs font-semibold text-soft">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold leading-snug">
                  {e.title}
                </h3>

                <p className="mt-1 text-sm text-soft">
                  {e.org}
                  {e.place ? ` · ${e.place}` : ""}
                </p>

                {e.points.map((point, n) => (
                  <p
                    key={n}
                    className="mt-3 text-sm leading-relaxed text-soft"
                  >
                    {point}
                  </p>
                ))}
              </article>
            );
          })}
        </div>

        {/* RIGHT: ANIMATED EDUCATION ILLUSTRATION */}
        <div className="flex min-h-[420px] items-center justify-center overflow-hidden rounded-xl border border-line bg-bg lg:min-h-full">

          <style>{`
            @keyframes bookFloat {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-12px); }
            }

            @keyframes penMove {
              0%, 100% { transform: rotate(-8deg) translateY(0); }
              50% { transform: rotate(2deg) translateY(-8px); }
            }

            .education-book {
              animation: bookFloat 4s ease-in-out infinite;
            }

            .education-pen {
              transform-origin: 310px 105px;
              animation: penMove 2.5s ease-in-out infinite;
            }

            @media (prefers-reduced-motion: reduce) {
              .education-book,
              .education-pen {
                animation: none;
              }
            }
          `}</style>

          <svg
            viewBox="0 0 420 390"
            className="w-full max-w-[440px] p-5 sm:p-8"
            fill="none"
            role="img"
            aria-label="Animated open notebook and pen illustration"
          >
            <g className="education-book">

              {/* Book pages */}
              <path
                d="M55 120 Q125 85 210 125 L210 305 Q130 265 55 295 Z"
                fill="var(--surface)"
                stroke="var(--g2)"
                strokeWidth="3"
                strokeLinejoin="round"
              />

              <path
                d="M365 120 Q295 85 210 125 L210 305 Q290 265 365 295 Z"
                fill="var(--surface)"
                stroke="var(--g2)"
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Book spine */}
              <path
                d="M210 125 V305"
                stroke="var(--g2)"
                strokeWidth="3"
              />

              {/* Page details */}
              <g
                stroke="var(--soft)"
                strokeWidth="3"
                strokeLinecap="round"
                opacity=".7"
              >
                <path d="M85 155 Q140 140 180 160" />
                <path d="M85 185 Q140 170 180 190" />
                <path d="M85 215 Q140 200 180 220" />
                <path d="M240 160 Q290 140 335 155" />
                <path d="M240 190 Q290 170 335 185" />
                <path d="M240 220 Q290 200 335 215" />
              </g>

              {/* Book bottom */}
              <path
                d="M55 295 Q130 265 210 305 Q290 265 365 295"
                stroke="var(--g2)"
                strokeWidth="3"
                strokeLinecap="round"
              />

            </g>

            {/* Animated pen */}
            <g className="education-pen">
              <path
                d="M285 65 L320 30 L345 55 L310 90 Z"
                fill="var(--g1)"
                stroke="var(--g1)"
                strokeWidth="2"
              />

              <path
                d="M310 90 L285 115 L285 65 Z"
                fill="var(--g2)"
                stroke="var(--g2)"
                strokeWidth="2"
              />

              <path
                d="M285 115 L285 65"
                stroke="var(--ink)"
                strokeWidth="2"
              />

              <path
                d="M320 30 L345 55"
                stroke="var(--ink)"
                strokeWidth="2"
              />
            </g>

            {/* Decorative sparkles */}
            <g fill="var(--g1)">
              <path d="M85 75 L90 90 L105 95 L90 100 L85 115 L80 100 L65 95 L80 90 Z" />
              <path d="M340 165 L344 176 L355 180 L344 184 L340 195 L336 184 L325 180 L336 176 Z" />
            </g>

            <circle cx="75" cy="240" r="5" fill="var(--g2)" />
            <circle cx="350" cy="250" r="5" fill="var(--g1)" />

          </svg>
        </div>

      </div>
    </div>
  );
}


function Skills({ groups }: { groups: Content["skills"] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {groups.filter((g) => g.items.length).map((g, i) => {
        const color = i < 6 ? `var(--g${i + 1})` : "var(--soft)";

        return (
          <article
            key={i}
            className="group rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            style={{
              borderTopColor: color,
              borderTopWidth: "3px",
            }}
          >
            <h3 className="flex items-center gap-2.5 text-lg font-semibold">
              <span
                className="dot"
                style={{ "--c": color } as React.CSSProperties}
              />
              {g.name}
            </h3>

            <div className="mt-4 flex flex-wrap gap-2">
              {g.items.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="rounded-full border border-line bg-[var(--bg)] px-3 py-1.5 text-sm font-medium text-soft transition-all duration-200 hover:-translate-y-0.5 hover:text-ink"
                  style={{
                    borderColor: `color-mix(in srgb, ${color} 35%, var(--line))`,
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}


function Languages({ items }: { items: Content["languages"] }) {
  const levelColors: Record<string, string> = {
    Native: "var(--g2)",
    Professional: "var(--g4)",
    Basic: "var(--g1)",
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((language, i) => (
        <article
          key={`${language.name}-${i}`}
          className="group rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--g2)] hover:shadow-lg"
        >
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
              style={{
                backgroundColor: `color-mix(in srgb, ${levelColors[language.level] ?? "var(--soft)"} 15%, transparent)`,
                color: levelColors[language.level] ?? "var(--soft)",
              }}
            >
              {language.name.slice(0, 2).toUpperCase()}
            </div>

            <div className="min-w-0">
              <h3 className="text-lg font-semibold">{language.name}</h3>
              <p className="mt-1 text-sm text-soft">
                {language.level}
              </p>
            </div>

            <span
              className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: levelColors[language.level] ?? "var(--soft)",
              }}
            />
          </div>
        </article>
      ))}
    </div>
  );
}

function Extra({ section }: { section: Content["custom"][number] }) {
  return (
    <div className="flex flex-col gap-12">
      {section.intro && <Prose text={section.intro} />}
      {section.items.map((x, i) => (
        <article key={i} className={x.image ? "grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" : "max-w-[46rem]"}>
          {x.image && <img src={x.image} alt="" loading="lazy" className="w-full rounded-xl border border-line" />}
          <div>
            <h3 className="text-[1.35rem] font-semibold leading-snug">{x.title}</h3>
            {(x.org || x.date) && <p className="mt-1 text-soft">{[x.org, x.date].filter(Boolean).join(", ")}</p>}
            {x.text && <p className="mt-3 whitespace-pre-line">{x.text}</p>}
            {x.link && <p className="mt-3 font-semibold"><a className="link" href={x.link} target="_blank" rel="noopener noreferrer">Open link</a></p>}
          </div>
        </article>
      ))}
    </div>
  );
}


function Contact({ c }: { c: Content }) {
  const p = c.profile;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const subject = String(data.get("subject") || "");
    const message = String(data.get("message") || "");

    const body = `
Name: ${name}
Email: ${email}

${message}
    `;

    window.location.href =
      `mailto:${p.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section
      id="contact"
      className="border-t border-line bg-surface"
    >
      <div className="wrap py-20 lg:py-28" data-reveal="rise">

        <div className="mb-12 text-center">
          <h2 className="section-title">
            {c.contact.heading || "Contact Me"}
          </h2>
          <p className="mt-3 font-semibold text-[var(--g2)]">
            Let's Connect!
          </p>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-line bg-bg lg:grid-cols-2">

          {/* LEFT: CONTACT INFORMATION */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">

            <h3 className="text-2xl font-bold">
              Looking for an internship
              <span className="block mt-1 text-[var(--g2)]">
                in Data Science, AI or Software Development.
              </span>
            </h3>

            <p className="mt-5 max-w-[45ch] leading-relaxed text-soft">
              If you have an opportunity, a research idea
              or a project in mind, I'd love to hear from you.
              Email is the quickest way to reach me.
            </p>

            {p.email && (
              <a
                href={`mailto:${p.email}`}
                className="mt-8 break-all text-xl font-bold link sm:text-2xl"
              >
                {p.email}
              </a>
            )}

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-4 text-base font-medium">

              {p.phone && (
                <a
                  className="link"
                  href={`tel:${p.phone.replace(/[^+\d]/g, "")}`}
                >
                  Phone
                </a>
              )}

              {p.linkedin && (
                <a
                  className="link"
                  href={p.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              )}

              {p.github && (
                <a
                  className="link"
                  href={p.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              )}

              {p.resume && (
                <a
                  className="link"
                  href={p.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Resume (PDF)
                </a>
              )}

              {p.cv && (
                <a
                  className="link"
                  href={p.cv}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Full CV (PDF)
                </a>
              )}

            </div>

            <p className="mt-12 text-sm text-soft">
              {p.name}
              {p.location && ` · ${p.location}`}
            </p>

          </div>

          {/* RIGHT: CONTACT FORM */}
          <div className="p-5 sm:p-8 lg:p-10">

            <form
              onSubmit={handleSubmit}
              className="flex h-full flex-col gap-5 rounded-2xl border border-line bg-surface p-5 sm:p-7"
            >

              <div>
                <h3 className="text-xl font-bold">
                  Send Me a Message
                </h3>
                <p className="mt-2 text-sm text-soft">
                  Have a question or opportunity? Let's talk.
                </p>
              </div>

              <input
                type="text"
                name="name"
                placeholder="Your Name"
                required
                className="w-full rounded-xl border border-line bg-bg px-4 py-4 outline-none transition focus:border-[var(--g2)]"
              />

              <input
                type="email"
                name="email"
                placeholder="Your Email"
                required
                className="w-full rounded-xl border border-line bg-bg px-4 py-4 outline-none transition focus:border-[var(--g2)]"
              />

              <input
                type="text"
                name="subject"
                placeholder="Subject"
                required
                className="w-full rounded-xl border border-line bg-bg px-4 py-4 outline-none transition focus:border-[var(--g2)]"
              />

              <textarea
                name="message"
                placeholder="Your Message"
                rows={6}
                required
                className="w-full flex-1 resize-y rounded-xl border border-line bg-bg px-4 py-4 outline-none transition focus:border-[var(--g2)]"
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--g2)] px-6 py-4 font-bold text-[#102033] transition hover:opacity-90 hover:-translate-y-0.5"
              >
                Send Message →
              </button>

              <p className="text-xs text-soft">
                Submitting opens your default email application
                with your message prepared for sending.
              </p>

            </form>

          </div>
        </div>

        <p className="mt-10 text-center text-sm text-soft">
          © {new Date().getFullYear()} {p.name}. All rights reserved.
        </p>

      </div>
    </section>
  );
}
