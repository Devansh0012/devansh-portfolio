import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Rss } from "lucide-react";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { ReadingProgress } from "@/components/blog/ReadingProgress";

import Newsletter from "@/components/blog/Newsletter";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  timeZone: "UTC",
  day: "numeric",
});

type Params = Promise<{ slug: string }>;

// A missing .mdx file means the slug doesn't exist and should 404; any other
// failure (broken frontmatter, MDX compile error) must surface, not be
// swallowed as a not-found.
const isMissingPost = (error: unknown) => (error as NodeJS.ErrnoException)?.code === "ENOENT";

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await getPostBySlug(slug);
    return {
      title: post.title,
      description: post.description,
      alternates: { canonical: `/blog/${post.slug}` },
      openGraph: {
        title: post.title,
        description: post.description,
        type: "article",
        images: ["/og-cover.png"],
      },
      twitter: {
        card: "summary_large_image",
        images: ["/og-cover.png"],
        title: post.title,
        description: post.description,
      },
    } satisfies Metadata;
  } catch (error) {
    if (!isMissingPost(error)) throw error;
    return {
      title: "Blog post",
      description: "Article not found",
    } satisfies Metadata;
  }
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch((error: unknown) => {
    if (!isMissingPost(error)) throw error;
    return null;
  });
  if (!post) {
    notFound();
  }

  // Posts arrive newest-first, so the neighbours in this list are the natural
  // "newer" and "older" article — a sequence the reader can actually follow,
  // unlike the previous "first two posts that aren't this one".
  const allPosts = await getAllPosts();
  const index = allPosts.findIndex((entry) => entry.slug === slug);
  const newer = index > 0 ? allPosts[index - 1] : null;
  const older = index >= 0 && index < allPosts.length - 1 ? allPosts[index + 1] : null;

  return (
    <>
      <ReadingProgress />
      <div className="frame reading">
        <header className="border-b border-rule pt-6 pb-9">
          <div className="actions mb-8 justify-between">
            <Link href="/blog">
              <ArrowLeft aria-hidden size={16} /> All posts
            </Link>
            <a href="/rss.xml">
              <Rss aria-hidden size={15} /> RSS
            </a>
          </div>
          <p className="meta mb-4">
            {post.category} ·{" "}
            <time dateTime={post.date}>{dateFormatter.format(new Date(post.date))}</time> ·{" "}
            <span className="whitespace-nowrap">{post.readingTime}</span>
          </p>
          <h1 className="display text-[clamp(2.4rem,5vw,3.65rem)]">{post.title}</h1>
          <p className="lead text-muted">{post.description}</p>
          {post.heroQuote && (
            <blockquote className="mt-6 border-l-2 border-accent pl-5 font-serif text-xl italic">
              “{post.heroQuote}”
            </blockquote>
          )}
        </header>
        <article className="pt-4 pb-12">{post.content}</article>
        <nav
          aria-label="More posts"
          className="grid gap-6 border-t border-rule py-8 sm:grid-cols-2"
        >
          {older && (
            <Link href={`/blog/${older.slug}` as Route} className="group">
              <span className="meta flex items-center gap-1">
                <ArrowLeft aria-hidden size={14} /> Older post
              </span>
              <span className="mt-2 block font-serif text-xl group-hover:underline">
                {older.title}
              </span>
            </Link>
          )}
          {newer && (
            <Link href={`/blog/${newer.slug}` as Route} className="group sm:col-start-2">
              <span className="meta flex items-center gap-1">
                Newer post <ArrowRight aria-hidden size={14} />
              </span>
              <span className="mt-2 block font-serif text-xl group-hover:underline">
                {newer.title}
              </span>
            </Link>
          )}
          <Link className="text-link sm:col-span-2" href="/blog">
            Browse all posts →
          </Link>
        </nav>
        <Newsletter />
      </div>
    </>
  );
}
