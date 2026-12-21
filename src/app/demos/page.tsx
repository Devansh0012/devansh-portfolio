import Link from "next/link";
import type { Route, Metadata } from "next";
import { demos } from "@/lib/data";
import BurstPreview from "@/components/demos/BurstPreview";

export const metadata: Metadata = {
  title: "Interactive demos",
  description: "Interactive simulations of systems, algorithms, data structures and mathematics.",
};

export default function DemosPage() {
  return (
    <div className="frame pb-14">
      <section className="intro grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div>
          <nav className="meta mb-4" aria-label="Breadcrumb">
            <Link className="hover:underline" href="/engineer">
              Terminal
            </Link>{" "}
            / Demos
          </nav>
          <h1 className="display">Interactive demos</h1>
          <p className="lead">
            How many requests can a gateway accept at once? Change the burst size to see when it
            starts rejecting traffic.
          </p>
          <div className="actions mt-4">
            <Link href="/demos/rate-limiter">Compare three rate limiters →</Link>
          </div>
        </div>
        <BurstPreview />
      </section>
      <section className="border-t border-ink pt-8">
        <h2 className="heading mb-5">All experiments</h2>
        {demos.map((demo) => (
          <Link key={demo.id} href={demo.path as Route} className="index-row group">
            <span className="meta">{demo.category}</span>
            <div>
              <h3 className="flex justify-between gap-4 text-xl font-medium tracking-tight group-hover:underline">
                {demo.title}
                <span aria-hidden className="text-accent">
                  →
                </span>
              </h3>
              <p className="mt-1 max-w-[66ch] text-muted">{demo.description}</p>
              <p className="meta mt-2">{demo.tech.join(" · ")}</p>
            </div>
          </Link>
        ))}
        <p className="mt-5 border-t border-rule pt-6 text-sm text-muted">
          All five experiments run in your browser. Files and drawings stay on your device. The math
          demos let you compare JavaScript and WebAssembly.
        </p>
      </section>
    </div>
  );
}
