import type {
  AnchorHTMLAttributes,
  DetailedHTMLProps,
  HTMLAttributes,
  TableHTMLAttributes,
} from "react";
import Link from "next/link";
import type { Route } from "next";
import { clsx } from "clsx";

import QueueDiagram from "@/components/QueueDiagram";

const Anchor = ({
  href = "",
  children,
  className,
  ...rest
}: DetailedHTMLProps<AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>) => {
  const composedClass = clsx(
    // Links are underlined, not colour-only: colour alone fails for anyone with
    // a colour-vision deficiency, and an underline is the convention readers
    // already know (Jakob's Law).
    "text-link",
    className
  );

  if (!href) {
    return (
      <span className={composedClass} {...rest}>
        {children}
      </span>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} className={composedClass} {...rest}>
        {children}
      </a>
    );
  }

  if (href.startsWith("http")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={composedClass}
        {...rest}
      >
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link href={href as Route} className={composedClass}>
      {children}
    </Link>
  );
};

const Heading = (Tag: "h1" | "h2" | "h3" | "h4", className: string) =>
  function HeadingComponent({
    children,
    ...props
  }: DetailedHTMLProps<HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  };

export const mdxComponents = {
  QueueDiagram,
  a: Anchor,
  // `scroll-mt` keeps a heading clear of the sticky navbar when an in-page
  // anchor is followed; without it the target lands underneath the header.
  h1: Heading(
    "h1",
    "mt-14 scroll-mt-2 text-3xl font-bold tracking-tight text-ink first:mt-0 md:text-4xl"
  ),
  h2: Heading(
    "h2",
    "mt-14 scroll-mt-2 border-b border-rule pb-3 heading"
  ),
  h3: Heading("h3", "mt-10 scroll-mt-2 text-xl font-semibold tracking-tight text-ink md:text-2xl"),
  h4: Heading("h4", "mt-8 scroll-mt-2 text-lg font-semibold tracking-tight text-ink"),
  p: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLParagraphElement>, HTMLParagraphElement>) => (
    <p className="mt-5 text-[1.0625rem] leading-8 text-ink" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLUListElement>, HTMLUListElement>) => (
    <ul className="my-6 ml-6 list-disc space-y-2 marker:text-muted" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLOListElement>, HTMLOListElement>) => (
    <ol className="my-6 ml-6 list-decimal space-y-2 marker:text-muted" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLLIElement>, HTMLLIElement>) => (
    <li className="pl-2 leading-7 text-ink" {...props}>
      {children}
    </li>
  ),
  blockquote: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLQuoteElement>, HTMLQuoteElement>) => (
    <blockquote
      className="my-8 border-l-2 border-rule bg-wash px-5 py-4 text-base italic leading-7 text-ink"
      {...props}
    >
      {children}
    </blockquote>
  ),
  code: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>) => (
    <code
      className="rounded border border-rule bg-wash px-1.5 py-0.5 font-mono text-[0.85em] text-ink"
      {...props}
    >
      {children}
    </code>
  ),
  pre: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLPreElement>, HTMLPreElement>) => (
    <pre
      // tabIndex makes a horizontally scrolling code block reachable by
      // keyboard; without it the overflow is mouse-only.
      tabIndex={0}
      className="my-8 overflow-x-auto rounded border border-rule bg-wash p-5 font-mono text-sm leading-relaxed text-ink [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    >
      {children}
    </pre>
  ),
  hr: (props: DetailedHTMLProps<HTMLAttributes<HTMLHRElement>, HTMLHRElement>) => (
    <hr className="my-12 border-rule" {...props} />
  ),
  // Wide tables must scroll inside their own container rather than making the
  // whole page pan sideways.
  table: ({ children, ...props }: DetailedHTMLProps<TableHTMLAttributes<HTMLTableElement>, HTMLTableElement>) => (
    <div className="my-8 overflow-x-auto rounded border border-rule">
      <table className="w-full border-collapse text-left text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLTableCellElement>, HTMLTableCellElement>) => (
    <th
      className="border-b border-rule bg-wash px-4 py-3 font-semibold text-ink"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }: DetailedHTMLProps<HTMLAttributes<HTMLTableCellElement>, HTMLTableCellElement>) => (
    <td className="border-b border-rule px-4 py-3 text-ink" {...props}>
      {children}
    </td>
  ),
};
