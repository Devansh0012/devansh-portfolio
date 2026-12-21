import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export function DemoHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="border-b border-rule bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 meta">
            <li>
              <Link
                href="/engineer"
                className="inline-flex min-h-11 items-center hover:text-ink hover:underline"
              >
                Terminal
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3 w-3" />
            </li>
            <li>
              <Link
                href="/demos"
                className="inline-flex min-h-11 items-center hover:text-ink hover:underline"
              >
                Demos
              </Link>
            </li>
          </ol>
        </nav>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="heading">{title}</h1>
            <p className="mt-1 text-sm text-muted">{description}</p>
          </div>
          {actions}
        </div>
      </div>
    </div>
  );
}
