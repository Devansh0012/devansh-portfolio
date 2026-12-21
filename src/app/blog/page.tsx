import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import BlogContent from "@/components/blog/BlogContent";
import Newsletter from "@/components/blog/Newsletter";

export const metadata: Metadata = {
  title: "Writing",
  description: "Engineering notes, incident reviews and hackathon stories by Devansh Dubey.",
};

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const posts = await getAllPosts();
  const { tag } = await searchParams;
  return (
    <div className="frame max-w-[54rem]">
      <header className="intro flex items-baseline justify-between gap-4">
        <h1 className="display">Writing</h1>
        <a className="text-link" href="/rss.xml">
          RSS feed ↗
        </a>
      </header>
      <BlogContent key={tag} posts={posts} initialTag={tag} />
      <Newsletter />
    </div>
  );
}
