"use client";

import { cn } from "@/lib/utils";

interface TabsProps {
  tabs: {
    value: string;
    label: string;
    /** Optional count shown beside the label so the choice is informed. */
    count?: number;
  }[];
  activeTab: string;
  onTabChange: (value: string) => void;
  /** Describes the group for screen readers, e.g. "Filter posts by category". */
  label: string;
  className?: string;
}

export function Tabs({ tabs, activeTab, onTabChange, label, className }: TabsProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap gap-x-3 sm:gap-x-6 border-b border-rule", className)}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onTabChange(tab.value)}
          aria-pressed={activeTab === tab.value}
          className="min-h-11 border-b-2 border-transparent text-sm font-medium text-muted hover:text-accent aria-pressed:border-accent aria-pressed:text-accent"
        >
          {tab.label}{" "}
          <span className="ml-1 hidden min-[380px]:inline font-mono text-xs">{tab.count}</span>
        </button>
      ))}
    </div>
  );
}
