import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  communityMetrics,
  education,
  experiences,
  heroHighlights,
  projects,
  skillCategories,
  testimonials,
} from "@/lib/data";
import { SectionNav } from "@/components/SectionNav";
import { SITE, mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Devansh Dubey's experience at Palo Alto Networks and Portkey AI building AI gateways, MCP, OAuth, provider integrations, and document infrastructure.",
};

const sections = [
  { id: "highlights", label: "Highlights" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Case studies" },
  { id: "skills", label: "Skills" },
  { id: "testimonials", label: "Testimonials" },
  { id: "education", label: "Education" },
  { id: "community", label: "Community" },
] as const;

function Section({ id, children }: { id: (typeof sections)[number]["id"]; children: ReactNode }) {
  return (
    <section
      id={id}
      className="scroll-mt-14 mb-12 md:scroll-mt-0"
      aria-labelledby={id + "-heading"}
    >
      <h2 id={id + "-heading"} className="heading mb-4">
        {sections.find((item) => item.id === id)?.label}
      </h2>
      {children}
    </section>
  );
}

export default function RecruiterPage() {
  return (
    <div className="frame pb-14">
      <header className="intro">
        <h1 className="display">{SITE.name}</h1>
        <p className="lead">
          {SITE.role} in Bengaluru, India. I work on model routing, tool discovery and
          authentication for the Portkey gateway.
        </p>
        <div className="actions mt-4">
          <a href={SITE.resumeUrl} target="_blank" rel="noopener noreferrer">
            View résumé ↗
          </a>
          <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn ↗
          </a>
          <a href={mailto("Opportunity for Devansh Dubey")}>Email me</a>
        </div>
      </header>
      <div className="grid items-start gap-6 border-t border-ink md:grid-cols-[12rem_minmax(0,1fr)] md:gap-12 md:pt-9">
        <SectionNav sections={sections} />
        <div className="min-w-0">
          <Section id="highlights">
            <dl className="grid gap-4 sm:grid-cols-3">
              {heroHighlights.map((item) => (
                <div key={item.label}>
                  <dt className="meta">{item.label}</dt>
                  <dd className="mt-1 text-lg font-medium">
                    {item.value}
                    <span className="block text-sm font-normal text-muted">{item.sublabel}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section id="experience">
            {experiences.map((role) => (
              <article
                key={role.id}
                id={role.id}
                className="index-row scroll-mt-14 md:scroll-mt-0 md:grid-cols-[8rem_1fr]"
              >
                <div className="meta">
                  {role.start} – {role.end}
                  <span className="block">{role.location}</span>
                </div>
                <div>
                  <h3 className="text-xl font-medium tracking-tight">
                    {role.url ? (
                      <a
                        className="hover:text-accent hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={role.url}
                      >
                        {role.company} ↗
                      </a>
                    ) : (
                      role.company
                    )}
                  </h3>
                  <p className="mt-1 text-muted">{role.role}</p>
                  <p className="mt-3 leading-relaxed">{role.summary}</p>
                  <ul className="mt-3 ml-5 list-disc space-y-2 leading-relaxed marker:text-accent">
                    {role.achievements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="meta mt-4">{role.tech.join(" · ")}</p>
                </div>
              </article>
            ))}
          </Section>
          <Section id="projects">
            {projects.map((project) => (
              <article key={project.title} className="border-t border-rule py-5">
                <h3 className="text-xl font-medium tracking-tight">
                  <a
                    className="text-link"
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {project.title} ↗
                  </a>
                </h3>
                <p className="mt-2 leading-relaxed">{project.description}</p>
                {project.highlight && (
                  <p className="mt-2 leading-relaxed text-muted">{project.highlight}</p>
                )}
                <p className="meta mt-3">{project.tech.join(" · ")}</p>
              </article>
            ))}
          </Section>
          <Section id="skills">
            <dl>
              {skillCategories.map((category) => (
                <div key={category.title} className="index-row">
                  <dt className="font-medium">{category.title}</dt>
                  <dd className="leading-relaxed text-muted">{category.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section id="testimonials">
            {testimonials.map((item) => (
              <figure key={item.name} className="border-t border-rule py-6">
                <blockquote className="font-serif text-2xl leading-snug">“{item.quote}”</blockquote>
                <figcaption className="mt-3 text-sm text-muted">
                  {item.name} · {item.title}
                </figcaption>
              </figure>
            ))}
          </Section>
          <Section id="education">
            {education.map((item) => (
              <div className="index-row" key={item.degree}>
                <span className="meta">{item.graduation}</span>
                <div>
                  <h3 className="font-medium">{item.degree}</h3>
                  <p className="mt-1 text-muted">
                    {item.institution}, {item.university}
                  </p>
                  <p className="mt-3">{item.highlights.join(" · ")}</p>
                </div>
              </div>
            ))}
          </Section>
          <Section id="community">
            <dl>
              {communityMetrics.map((item) => (
                <div className="index-row" key={item.label}>
                  <dt className="font-medium">{item.label}</dt>
                  <dd>
                    {item.value} · {item.sublabel}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="actions">
              <Link href="/community">Community waitlist →</Link>
              <Link href="/demos">Try the demos →</Link>
            </div>
          </Section>
          <a href={mailto("Opportunity for Devansh Dubey")} className="text-link">
            {SITE.email}
          </a>
        </div>
      </div>
    </div>
  );
}
