import Link from "next/link";
import QueueDiagram from "@/components/QueueDiagram";
import { SITE, mailto } from "@/lib/site";

const selectedWork = [
  [
    "Palo Alto Networks",
    "Moving MCP registry pagination into the database",
    "/recruiter#palo-alto-networks",
  ],
  ["Portkey AI", "Counting cached tokens across four model providers", "/recruiter#portkey"],
  ["Docxster", "Making scanned documents searchable", "/blog/docxster-drive-architecture"],
] as const;

export default function HomePage() {
  return (
    <div className="frame">
      <header className="pt-10 pb-7 md:pt-14 md:pb-10">
        <p className="meta">Software engineer &nbsp; / &nbsp; Bengaluru, India</p>
        <h1 className="display mt-2">{SITE.name}</h1>
        <p className="lead text-balance">
          I build AI gateways at Palo Alto Networks. I work on how applications find tools and sign
          in through the Model Context Protocol (MCP).
        </p>
        <div className="actions mt-3">
          <Link href="/recruiter#experience">Work history →</Link>
          <a href={mailto("Hello from your portfolio")}>Email me</a>
          <a href={SITE.github} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        </div>
      </header>

      <section className="grid items-center gap-6 border-y border-ink py-8 md:grid-cols-[1.1fr_1fr] md:gap-[5%] md:py-10">
        <div>
          <p className="meta text-accent">Docxster &nbsp; / &nbsp; August 2025</p>
          <h2 className="mt-3 font-serif text-[clamp(2rem,3.35vw,2.75rem)] leading-[1.06] tracking-[-.035em]">
            What happened when 60,000 webhooks arrived in under three minutes?
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed">
            One slow job could hold up requests from every customer. We split the queue by tenant
            and let workers signal when the gateway needed to slow down.
          </p>
          <div className="actions mt-3 gap-x-5">
            <Link href="/blog/resilient-queues">Read the case study →</Link>
            <Link href="/demos/rate-limiter">Try the rate limiter →</Link>
          </div>
        </div>
        <QueueDiagram />
      </section>

      <section className="py-9 md:pb-16">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="heading">Selected work</h2>
          <Link href="/recruiter#projects" className="text-link py-2 text-sm">
            All projects →
          </Link>
        </div>
        {selectedWork.map(([company, title, href]) => (
          <Link key={company} href={href} className="index-row group">
            <span className="meta">{company}</span>
            <span className="flex items-baseline justify-between gap-4 font-serif text-[1.55rem] leading-tight tracking-tight group-hover:text-accent group-hover:underline">
              {title}
              <span aria-hidden className="text-lg text-accent">
                →
              </span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
