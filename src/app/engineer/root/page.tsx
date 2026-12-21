import Link from "next/link";
import { ArrowLeft, ShieldAlert, Terminal } from "lucide-react";
import { mailto } from "@/lib/site";

export const metadata = {
  title: "Root Workspace",
  description: "Hidden mode unlocked via the terminal Easter egg.",
};

export default function RootWorkspacePage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-20">
        <Link
          href="/engineer"
          className="inline-flex min-h-[40px] w-fit items-center gap-2 text-sm font-semibold text-positive hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to the console
        </Link>

        <p className="inline-flex w-fit items-center gap-2 font-mono text-sm text-positive">
          <Terminal aria-hidden="true" className="h-3.5 w-3.5" /> root workspace
        </p>
        <h1 className="heading">You found the root console.</h1>
        <p className="text-base leading-relaxed text-muted">
          This space hosts raw experiments, chaos engineering drills, and staged migrations. Access
          is invite-only. If you want a tour, mention the Easter egg in your message.
        </p>

        <div className="border-y border-rule py-6">
          <h2 className="flex items-center gap-3 text-sm font-semibold text-ink">
            <ShieldAlert aria-hidden="true" className="h-5 w-5 text-negative" />
            Operational safeguards
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            {[
              "Synthetic traffic generator for validating rate limiter rollouts.",
              "Scenario framework for replaying previous incidents and postmortems.",
              "Replay buffer for GraphQL and REST edge requests.",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.45rem] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/70"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3">
          {/* A plain anchor: next/link is for in-app routes, and wrapping a
              mailto: in the client router can swallow the handoff to the mail
              client entirely. */}
          <a
            href={mailto("Root workspace tour")}
            className="inline-flex min-h-[44px] items-center gap-2 text-link"
          >
            Request access
          </a>
          <Link href="/demos" className="inline-flex min-h-[44px] items-center gap-2 text-link">
            Try the demos
          </Link>
        </div>
      </div>
    </div>
  );
}
