import type { Metadata } from "next";
import Link from "next/link";
import SubscriptionForm from "@/components/SubscriptionForm";
import { mailto } from "@/lib/site";

export const metadata: Metadata = {
  title: "Community",
  description: "Join Devansh's developer community for workshops, newsletters and upcoming events.",
};

export default function CommunityPage() {
  return (
    <div className="frame">
      <header className="intro">
        <h1 className="display">Community</h1>
        <p className="lead">
          I’m starting a group for developers who want to talk through system design decisions and
          learn from production incidents.
        </p>
      </header>
      <div className="grid gap-10 border-y border-ink py-10 md:grid-cols-2 md:gap-16">
        <section>
          <h2 className="heading">What I’m planning</h2>
          <ul className="mt-5 space-y-4 text-[1.0625rem] leading-relaxed">
            <li>
              Monthly workshops where we take apart a system, trace a failure and discuss how to
              prevent it.
            </li>
            <li>An asynchronous book club on system design and developer tools.</li>
            <li>Early invitations to community hackathons and Q&amp;A sessions.</li>
          </ul>
        </section>
        <section>
          <h2 className="heading">Join the waitlist</h2>
          <p className="mt-4 mb-5 text-muted">
            The group hasn’t opened yet. Confirm your address and I’ll email you when it does.
          </p>
          <SubscriptionForm type="community" buttonText="Notify me" />
        </section>
      </div>
      <div className="actions py-8">
        <Link href="/blog">Read the blog →</Link>
        <Link href="/demos">Try the demos →</Link>
        <a href={mailto("Hello from the community page")}>Email me</a>
      </div>
    </div>
  );
}
