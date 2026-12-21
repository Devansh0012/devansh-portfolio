import Link from "next/link";
import { SITE, navigation, mailto } from "@/lib/site";
import { IntroScreen } from "./IntroScreen";

export default function Footer() {
  return (
    <footer className="frame border-t border-rule pt-8 pb-6 text-sm">
      <div className="grid grid-cols-2 gap-5 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <p className="font-serif text-2xl tracking-tight">{SITE.name}</p>
          <p className="mt-1 text-muted">{SITE.role}</p>
          <a
            className="text-link inline-flex min-h-11 items-center"
            href={mailto("Hello from your portfolio")}
          >
            {SITE.email}
          </a>
        </div>
        <nav aria-label="Footer" className="grid justify-items-start">
          {navigation.map(({ href, label }) => (
            <Link key={href} className="nav-link" href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Elsewhere" className="grid justify-items-start">
          <a className="nav-link" href={mailto()}>
            Email
          </a>
          {Object.entries({
            GitHub: SITE.github,
            LinkedIn: SITE.linkedin,
            Résumé: SITE.resumeUrl,
          }).map(([label, href]) => (
            <a
              key={label}
              className="nav-link"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label} ↗ <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
          <a className="nav-link" href="/rss.xml">
            RSS feed
          </a>
        </nav>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 border-t border-rule pt-3 text-muted">
        <span className="mr-auto">
          © {new Date().getFullYear()} {SITE.name}
        </span>
        <IntroScreen />
        <a href="#main-content" className="py-3 hover:underline">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
