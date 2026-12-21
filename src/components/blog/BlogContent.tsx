"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Route } from "next";

import { Tabs } from "@/components/ui/Tabs";
import type { BlogSummary } from "@/lib/blog";

type Props = {
  posts: BlogSummary[];
  initialTag?: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  timeZone: "UTC",
  day: "numeric",
});

const tabCategories: Record<string, string[]> = {
  all: [],
  "tech-deep-dives": ["Tech Deep Dives", "Engineering", "Systems", "Architecture"],
  "hackathon-stories": ["Hackathon", "Projects", "Community"],
};

const tabLabels: Record<string, string> = {
  all: "All posts",
  "tech-deep-dives": "Technical",
  "hackathon-stories": "Hackathons",
};

const matchesTab = (post: BlogSummary, tab: string) => {
  const allowed = tabCategories[tab] ?? [];
  if (!allowed.length) return true;
  return allowed.some((category) => post.category.toLowerCase().includes(category.toLowerCase()));
};

export default function BlogContent({ posts, initialTag }: Props) {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string | undefined>(initialTag);

  // Posts matching the category tab only. This is the pool the tag list is
  // built from.
  const tabFiltered = useMemo(
    () => posts.filter((post) => matchesTab(post, activeTab)),
    [posts, activeTab],
  );

  const filteredPosts = useMemo(
    () =>
      selectedTag ? tabFiltered.filter((post) => post.tags.includes(selectedTag)) : tabFiltered,
    [tabFiltered, selectedTag],
  );

  // Keep all tags for the current category available when a tag is selected.
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    tabFiltered.forEach((post) => post.tags.forEach((tag) => tags.add(tag)));
    return Array.from(tags).sort();
  }, [tabFiltered]);

  const tabs = useMemo(
    () =>
      Object.keys(tabCategories).map((value) => ({
        value,
        label: tabLabels[value],
        count: posts.filter((post) => matchesTab(post, value)).length,
      })),
    [posts],
  );

  const isFiltered = activeTab !== "all" || Boolean(selectedTag);

  const clearFilters = () => {
    setActiveTab("all");
    setSelectedTag(undefined);
  };

  return (
    <>
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        label="Filter posts by category"
      />
      <div className="flex flex-wrap items-center gap-x-5 py-4">
        <label className="flex items-center gap-3 text-sm">
          Filter by tag
          <select
            className="min-h-11 max-w-[50vw] rounded border border-muted bg-paper px-2"
            value={selectedTag ?? ""}
            onChange={(e) => setSelectedTag(e.target.value || undefined)}
          >
            <option value="">All tags</option>
            {selectedTag && !allTags.includes(selectedTag) && (
              <option value={selectedTag}>#{selectedTag}</option>
            )}
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </label>
        <p className="meta mr-auto" aria-live="polite">
          Showing {filteredPosts.length} of {posts.length} posts
        </p>
        {isFiltered && (
          <button type="button" className="text-link min-h-11 text-sm" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>
      <section aria-label="Blog posts" className="pb-8">
        {filteredPosts.map((post) => (
          <article className="index-row md:grid-cols-[8rem_minmax(0,1fr)]" key={post.slug}>
            <div className="meta flex flex-wrap gap-x-3 md:grid">
              <time dateTime={post.date}>{dateFormatter.format(new Date(post.date))}</time>
              <span>{post.readingTime}</span>
            </div>
            <div>
              <Link href={`/blog/${post.slug}` as Route} className="group block">
                <h2 className="font-serif text-3xl leading-tight tracking-tight group-hover:text-accent group-hover:underline">
                  {post.title}
                </h2>
                <p className="mt-2 leading-relaxed text-muted">{post.description}</p>
              </Link>
              <div className="mt-2 flex flex-wrap gap-x-5">
                {post.tags.slice(0, 3).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selectedTag === tag}
                    className="meta min-h-10 text-accent hover:underline aria-pressed:underline"
                    onClick={() => setSelectedTag(selectedTag === tag ? undefined : tag)}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
        {!filteredPosts.length && (
          <div className="border-t border-rule py-10">
            <p>No posts match these filters.</p>
            <button className="text-link mt-3" onClick={clearFilters}>
              Show all posts
            </button>
          </div>
        )}
      </section>
    </>
  );
}
