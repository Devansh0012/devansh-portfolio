"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import type { Route } from "next";
import { Braces, ChevronRight, Cpu, Network, Terminal as TerminalIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SITE } from "@/lib/site";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { demos, education, experiences, projects, skillCategories, timeline } from "@/lib/data";

const Terminal2048 = dynamic(() => import("@/components/games/Terminal2048"), {
  ssr: false,
});
const TerminalTetris = dynamic(() => import("@/components/games/TerminalTetris"), {
  ssr: false,
});

type Game = "2048" | "tetris";

type HistoryEntry = {
  id: number;
  command: string;
  path: string;
  output: ReactNode;
};

type VisitorInfo = {
  ip: string;
  browser: string;
  os: string;
  device: string;
  city?: string;
  region?: string;
  country?: string;
  timezone?: string;
  isp?: string;
};

type VirtualNode = {
  type: "directory" | "file";
  description: string;
  content?: string;
};

type CommandDefinition = {
  description: string;
  usage: string;
  aliases?: string[];
};

const HOME_PATH = "/home/devansh";

const virtualFileSystem: Record<string, VirtualNode> = {
  "/": { type: "directory", description: "Virtual filesystem root" },
  "/home": { type: "directory", description: "User homes" },
  [HOME_PATH]: { type: "directory", description: "Engineering workspace" },
  [`${HOME_PATH}/README.md`]: {
    type: "file",
    description: "Console guide",
    content: [
      "# Devansh Engineering Console",
      "",
      "A public-safe interface to projects, systems thinking, demos, and technical writing.",
      "",
      "Start with: help, neofetch, projects, skills, experience, demos",
      "Explore with: ls, cd, cat, pwd",
      "Inspect endpoints with: curl /health or curl /api/stack",
    ].join("\n"),
  },
  [`${HOME_PATH}/about.txt`]: {
    type: "file",
    description: "Profile summary",
    content: [
      "Devansh Dubey",
      "Software Engineer at Palo Alto Networks",
      "",
      "Focus areas:",
      "- AI gateway infrastructure",
      "- Backend and distributed systems",
      "- MCP and OAuth",
      "- Developer tooling",
    ].join("\n"),
  },
  [`${HOME_PATH}/stack.json`]: {
    type: "file",
    description: "Technical stack",
    content: JSON.stringify(
      {
        languages: ["Go", "TypeScript", "Python", "Java", "C++", "SQL"],
        backend: ["Fastify", "Fiber", "FastAPI", "Django"],
        infrastructure: ["Kubernetes", "Docker", "Helm", "Redis", "PostgreSQL"],
        protocols: ["MCP", "OAuth 2.1", "OpenID Connect", "SSE"],
      },
      null,
      2,
    ),
  },
  [`${HOME_PATH}/projects`]: {
    type: "directory",
    description: "Selected engineering work",
  },
  [`${HOME_PATH}/projects/README.md`]: {
    type: "file",
    description: "Projects index",
    content:
      "Run `projects` to inspect selected work. Use `projects <query>` to filter by technology or title.",
  },
  [`${HOME_PATH}/demos`]: {
    type: "directory",
    description: "Interactive systems and algorithm demos",
  },
  [`${HOME_PATH}/demos/README.md`]: {
    type: "file",
    description: "Demos index",
    content: "Run `demos` to list interactive labs. Use `open demo:<id>` to launch one.",
  },
  [`${HOME_PATH}/logs`]: {
    type: "directory",
    description: "Public engineering focus log",
  },
  [`${HOME_PATH}/logs/README.md`]: {
    type: "file",
    description: "Engineering log guide",
    content: "Run `logs` for a public, high-level view of current engineering focus areas.",
  },
};

const commandDefinitions: Record<string, CommandDefinition> = {
  help: {
    description: "List commands or inspect one command",
    usage: "help [command]",
    aliases: ["?"],
  },
  man: { description: "Show command documentation", usage: "man <command>" },
  clear: { description: "Clear terminal output", usage: "clear", aliases: ["cls"] },
  history: { description: "Show command history", usage: "history" },
  pwd: { description: "Print the current directory", usage: "pwd" },
  ls: { description: "List a virtual directory", usage: "ls [path]", aliases: ["ll"] },
  cd: { description: "Change the virtual directory", usage: "cd [path]" },
  cat: { description: "Read a virtual file", usage: "cat <file>" },
  echo: { description: "Print text", usage: "echo <text>" },
  date: { description: "Show local date and time", usage: "date" },
  whoami: { description: "Inspect the current visitor session", usage: "whoami" },
  neofetch: {
    description: "Show the portfolio system profile",
    usage: "neofetch",
    aliases: ["sysinfo"],
  },
  status: { description: "Show console and network status", usage: "status" },
  skills: {
    description: "Inspect the engineering stack",
    usage: "skills [category]",
    aliases: ["stack"],
  },
  experience: {
    description: "Show professional experience",
    usage: "experience",
    aliases: ["work"],
  },
  education: { description: "Show education and qualifications", usage: "education" },
  projects: { description: "List or filter selected projects", usage: "projects [query|--all]" },
  demos: { description: "List or filter interactive demos", usage: "demos [query]" },
  logs: { description: "Show public engineering focus logs", usage: "logs" },
  blog: { description: "Open the engineering blog", usage: "blog" },
  contact: { description: "Show contact channels", usage: "contact" },
  resume: { description: "Open the public resume", usage: "resume" },
  open: {
    description: "Resolve a project, demo, or page",
    usage: "open <project|demo:id|blog|resume>",
  },
  curl: {
    description: "Query a virtual portfolio endpoint",
    usage: "curl </health|/api/profile|/api/stack>",
  },
  game: { description: "Launch a terminal game", usage: "game <2048|tetris>" },
};

const aliasMap = Object.entries(commandDefinitions).reduce<Record<string, string>>(
  (map, [command, definition]) => {
    definition.aliases?.forEach((alias) => {
      map[alias] = command;
    });
    return map;
  },
  {},
);

const commandNames = [...Object.keys(commandDefinitions), ...Object.keys(aliasMap)].sort();

const suggestions = ["neofetch", "skills", "projects", "curl /health", "whoami"];

function tokenize(value: string) {
  return (
    value
      .match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)
      ?.map((token) => token.replace(/^(["'])|(["'])$/g, "")) ?? []
  );
}

function normalizePath(currentPath: string, target = ".") {
  if (target === "~") return HOME_PATH;
  const source = target.startsWith("/") ? target.split("/") : `${currentPath}/${target}`.split("/");
  const parts: string[] = [];

  for (const part of source) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }

  return `/${parts.join("/")}`;
}

function displayPath(path: string) {
  return path.startsWith(HOME_PATH) ? path.replace(HOME_PATH, "~") || "~" : path;
}

function listDirectory(path: string) {
  const normalized = path.endsWith("/") && path !== "/" ? path.slice(0, -1) : path;
  const prefix = normalized === "/" ? "/" : `${normalized}/`;

  return Object.entries(virtualFileSystem)
    .filter(([candidate]) => candidate.startsWith(prefix) && candidate !== normalized)
    .filter(([candidate]) => !candidate.slice(prefix.length).includes("/"))
    .map(([candidate, node]) => ({ name: candidate.slice(prefix.length), node }))
    .sort((a, b) => {
      if (a.node.type !== b.node.type) return a.node.type === "directory" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
}

function detectClient() {
  const ua = navigator.userAgent;
  let browser = "Unknown";
  if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Edg")) browser = "Edge";
  else if (ua.includes("Chrome")) browser = "Chrome";
  else if (ua.includes("Safari")) browser = "Safari";

  let os = "Unknown";
  if (ua.includes("Android")) os = "Android";
  else if (/iPhone|iPad|iOS/.test(ua)) os = "iOS";
  else if (ua.includes("Mac")) os = "macOS";
  else if (ua.includes("Win")) os = "Windows";
  else if (ua.includes("Linux")) os = "Linux";

  const device = /Mobile|Android|iPhone/i.test(ua)
    ? "Mobile"
    : /iPad|Tablet/i.test(ua)
      ? "Tablet"
      : "Desktop";

  return { browser, os, device };
}

function JsonOutput({ value }: { value: unknown }) {
  return (
    <pre className="overflow-x-auto rounded border border-tech/15 bg-tech/[0.04] p-3 text-xs leading-relaxed text-tech">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

function TerminalLink({ href, children }: { href: string; children: ReactNode }) {
  const className =
    "inline-flex items-center gap-1 text-tech underline decoration-cyan-400/30 underline-offset-4 transition hover:decoration-tech";
  if (href.startsWith("/")) {
    return (
      <Link href={href as Route} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export default function TerminalMode() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [command, setCommand] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number | null>(null);
  const [currentPath, setCurrentPath] = useState(HOME_PATH);
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [visitorInfo, setVisitorInfo] = useState<VisitorInfo | null>(null);
  const [networkState, setNetworkState] = useState<"resolving" | "online" | "limited">("resolving");
  const [startedAt] = useState(() => Date.now());
  const prefersReducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  const compactPath = displayPath(currentPath);

  useEffect(() => {
    if (window.matchMedia("(min-width: 640px) and (pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    // A real shell shows output instantly. Smooth-scrolling to the newest entry
    // adds a few hundred milliseconds of travel between typing a command and
    // being able to read its result (Doherty Threshold), and it's animation a
    // reduced-motion user has explicitly opted out of.
    terminalRef.current?.scrollTo({
      top: activeGame ? 0 : terminalRef.current.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [entries, activeGame, prefersReducedMotion]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    const client = detectClient();

    const resolveVisitor = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("IP service unavailable");
        const data = await response.json();
        setVisitorInfo({
          ip: data.ip || "Unknown",
          ...client,
          city: data.city,
          region: data.region,
          country: data.country_name,
          timezone: data.timezone,
          isp: data.org,
        });
        setNetworkState("online");
      } catch {
        try {
          const fallback = await fetch("https://api.ipify.org?format=json");
          const data = await fallback.json();
          setVisitorInfo({ ip: data.ip || "Unknown", ...client });
          setNetworkState("limited");
        } catch {
          setVisitorInfo({ ip: "Unavailable", ...client });
          setNetworkState("limited");
        }
      } finally {
        window.clearTimeout(timeout);
      }
    };

    resolveVisitor();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const addEntry = useCallback((rawCommand: string, path: string, output: ReactNode) => {
    setEntries((previous) => [
      ...previous,
      { id: nextId.current++, command: rawCommand, path, output },
    ]);
  }, []);

  const renderHelp = useCallback((requested?: string) => {
    const resolved = requested ? (aliasMap[requested] ?? requested) : undefined;
    if (resolved && commandDefinitions[resolved]) {
      const definition = commandDefinitions[resolved];
      return (
        <div className="space-y-2">
          <p className="font-semibold text-ink">{resolved}</p>
          <p className="text-ink">{definition.description}</p>
          <p>
            <span className="text-muted">usage:</span>{" "}
            <span className="text-tech">{definition.usage}</span>
          </p>
          {definition.aliases?.length ? (
            <p>
              <span className="text-muted">aliases:</span> {definition.aliases.join(", ")}
            </p>
          ) : null}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div>
          <p className="font-semibold text-ink">Command index</p>
          <p className="text-muted">
            Use <span className="text-tech">man &lt;command&gt;</span> for details.
          </p>
        </div>
        <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(commandDefinitions).map(([name, definition]) => (
            <div key={name} className="grid grid-cols-[76px_1fr] gap-2">
              <span className="text-tech">{name}</span>
              <span className="text-muted">{definition.description}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }, []);

  const executeCommand = useCallback(
    (rawValue: string) => {
      const raw = rawValue.trim();
      if (!raw) return;

      const tokens = tokenize(raw);
      const requestedCommand = tokens[0]?.toLowerCase() ?? "";
      const canonicalCommand = aliasMap[requestedCommand] ?? requestedCommand;
      const args = tokens.slice(1);
      const argument = args.join(" ");
      const pathAtExecution = currentPath;
      const query = argument.toLowerCase();
      let output: ReactNode;

      switch (canonicalCommand) {
        case "help":
        case "man":
          output = renderHelp(args[0]?.toLowerCase());
          break;

        case "clear":
          setEntries([]);
          setCommand("");
          setCommandHistory((previous) => [...previous.slice(-49), raw]);
          setHistoryCursor(null);
          return;

        case "history":
          output = commandHistory.length ? (
            <ol className="space-y-1">
              {commandHistory.map((item, index) => (
                <li key={`${item}-${index}`}>
                  <span className="mr-3 text-muted">{index + 1}</span>
                  {item}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted">No command history in this session.</p>
          );
          break;

        case "pwd":
          output = <p className="text-tech">{currentPath}</p>;
          break;

        case "ls": {
          const target = normalizePath(currentPath, args[0] || ".");
          const node = virtualFileSystem[target];
          if (!node || node.type !== "directory") {
            output = <p className="text-negative">ls: {args[0] || target}: No such directory</p>;
            break;
          }
          const items = listDirectory(target);
          output = items.length ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(({ name, node: item }) => (
                <div key={name} className="flex min-w-0 items-center gap-2">
                  <span className={item.type === "directory" ? "text-tech" : "text-ink"}>
                    {item.type === "directory" ? "drwx" : "-rw-"}
                  </span>
                  <span
                    className={item.type === "directory" ? "font-semibold text-tech" : "text-ink"}
                  >
                    {name}
                    {item.type === "directory" ? "/" : ""}
                  </span>
                  <span className="truncate text-muted">{item.description}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">Directory is empty.</p>
          );
          break;
        }

        case "cd": {
          const target = normalizePath(currentPath, args[0] || "~");
          const node = virtualFileSystem[target];
          if (!node)
            output = <p className="text-negative">cd: {args[0]}: No such file or directory</p>;
          else if (node.type !== "directory")
            output = <p className="text-negative">cd: {args[0]}: Not a directory</p>;
          else {
            setCurrentPath(target);
            output = <p className="text-muted">cwd → {displayPath(target)}</p>;
          }
          break;
        }

        case "cat": {
          if (!args[0]) {
            output = <p className="text-negative">cat: missing file operand</p>;
            break;
          }
          const target = normalizePath(currentPath, args[0]);
          const node = virtualFileSystem[target];
          if (!node) output = <p className="text-negative">cat: {args[0]}: No such file</p>;
          else if (node.type !== "file")
            output = <p className="text-negative">cat: {args[0]}: Is a directory</p>;
          else
            output = (
              <pre className="whitespace-pre-wrap leading-relaxed text-ink">{node.content}</pre>
            );
          break;
        }

        case "echo":
          output = <p className="whitespace-pre-wrap text-ink">{argument}</p>;
          break;

        case "date":
          output = <p className="text-ink">{new Date().toString()}</p>;
          break;

        case "whoami":
          output = visitorInfo ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded border border-tech/15 bg-tech/[0.04] p-4">
                <p className="mb-3 flex items-center gap-2 font-semibold text-tech">
                  <Network className="h-4 w-4" /> Network identity
                </p>
                <dl className="grid grid-cols-[90px_1fr] gap-x-3 gap-y-1.5">
                  <dt className="text-muted">IP</dt>
                  <dd className="text-ink">{visitorInfo.ip}</dd>
                  {visitorInfo.city ? (
                    <>
                      <dt className="text-muted">Location</dt>
                      <dd>
                        {[visitorInfo.city, visitorInfo.region, visitorInfo.country]
                          .filter(Boolean)
                          .join(", ")}
                      </dd>
                    </>
                  ) : null}
                  {visitorInfo.timezone ? (
                    <>
                      <dt className="text-muted">Timezone</dt>
                      <dd>{visitorInfo.timezone}</dd>
                    </>
                  ) : null}
                  {visitorInfo.isp ? (
                    <>
                      <dt className="text-muted">Network</dt>
                      <dd>{visitorInfo.isp}</dd>
                    </>
                  ) : null}
                </dl>
              </div>
              <div className="rounded border border-rule bg-wash p-4">
                <p className="mb-3 flex items-center gap-2 font-semibold text-ink">
                  <Cpu className="h-4 w-4" /> Client context
                </p>
                <dl className="grid grid-cols-[90px_1fr] gap-x-3 gap-y-1.5">
                  <dt className="text-muted">Browser</dt>
                  <dd>{visitorInfo.browser}</dd>
                  <dt className="text-muted">OS</dt>
                  <dd>{visitorInfo.os}</dd>
                  <dt className="text-muted">Device</dt>
                  <dd>{visitorInfo.device}</dd>
                  <dt className="text-muted">Access</dt>
                  <dd className="text-positive">visitor</dd>
                </dl>
              </div>
            </div>
          ) : (
            <p className="animate-pulse text-accent">Resolving visitor session…</p>
          );
          break;

        case "neofetch":
          output = (
            <div className="grid gap-5 md:grid-cols-[180px_1fr]">
              <pre className="hidden select-none text-tech md:block">{`       ╭────────╮
       │  DD    │
       │  ▣ ▣   │
       │   ▽    │
       ╰────────╯
    engineering/os`}</pre>
              <div className="space-y-1.5">
                <p>
                  <span className="font-semibold text-tech">devansh</span>
                  <span className="text-muted">@</span>
                  <span className="font-semibold text-ink">portfolio</span>
                </p>
                <p className="text-muted">────────────────────────────</p>
                <p>
                  <span className="text-muted">Role</span> Software Engineer
                </p>
                <p>
                  <span className="text-muted">Focus</span> AI Infrastructure · Backend Systems
                </p>
                <p>
                  <span className="text-muted">Languages</span> Go · TypeScript · Python · Java
                </p>
                <p>
                  <span className="text-muted">Runtime</span> Next.js 15 · React 19 · TypeScript
                </p>
                <p>
                  <span className="text-muted">Infra</span> Kubernetes · Docker · Redis · PostgreSQL
                </p>
                <p>
                  <span className="text-muted">Protocols</span> MCP · OAuth 2.1 · OIDC · SSE
                </p>
              </div>
            </div>
          );
          break;

        case "status":
          output = (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["console", "operational", "text-positive"],
                [
                  "network",
                  networkState,
                  networkState === "online" ? "text-positive" : "text-accent",
                ],
                [
                  "session",
                  `${Math.max(1, Math.floor((Date.now() - startedAt) / 1000))}s`,
                  "text-tech",
                ],
                ["commands", String(commandHistory.length + 1), "text-accent"],
              ].map(([label, value, color]) => (
                <div key={label} className="rounded border border-rule bg-wash p-3">
                  <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
                  <p className={`mt-1 font-semibold ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          );
          break;

        case "skills": {
          const filtered = skillCategories.filter(
            (category) =>
              !query ||
              category.title.toLowerCase().includes(query) ||
              category.items.some((item) => item.toLowerCase().includes(query)),
          );
          output = filtered.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {filtered.map((category) => (
                <div key={category.title} className="rounded border border-rule bg-wash p-4">
                  <p className="mb-3 flex items-center gap-2 font-semibold text-ink">
                    <Braces className="h-4 w-4 text-tech" /> {category.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-rule bg-paper px-2 py-1 text-xs text-ink"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-accent">No stack category matched “{argument}”.</p>
          );
          break;
        }

        case "experience":
          output = (
            <div className="space-y-4">
              {experiences.map((item) => (
                <div key={item.company} className="border-l border-tech/30 pl-4">
                  <p className="font-semibold text-ink">{item.role}</p>
                  <p className="text-tech">
                    {item.company} <span className="text-muted">·</span> {item.start}—{item.end}
                  </p>
                  <p className="mt-1 max-w-3xl text-muted">{item.summary}</p>
                </div>
              ))}
            </div>
          );
          break;

        case "education":
          output = (
            <div className="space-y-3">
              {education.map((item) => (
                <div key={item.degree} className="rounded border border-rule bg-wash p-4">
                  <p className="font-semibold text-ink">{item.degree}</p>
                  <p className="text-ink">{item.institution}</p>
                  <p className="text-muted">
                    {item.university} · {item.graduation}
                  </p>
                </div>
              ))}
            </div>
          );
          break;

        case "projects": {
          const showAll = query === "--all";
          const filtered = projects.filter(
            (project) =>
              !query ||
              showAll ||
              [project.title, project.description, ...project.tech]
                .join(" ")
                .toLowerCase()
                .includes(query),
          );
          const visibleProjects = !query ? filtered.slice(0, 6) : filtered;
          output = filtered.length ? (
            <div className="space-y-3">
              <div className="grid gap-3 lg:grid-cols-2">
                {visibleProjects.map((project) => (
                  <div key={project.title} className="rounded border border-rule bg-wash p-4">
                    <p className="font-semibold text-ink">{project.title}</p>
                    <p className="mt-1 text-muted">{project.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.tech.map((tech) => (
                        <span key={tech} className="text-xs text-tech">
                          #{tech.replaceAll(" ", "-").toLowerCase()}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3">
                      <TerminalLink href={project.link}>open project ↗</TerminalLink>
                    </div>
                  </div>
                ))}
              </div>
              {!query && filtered.length > visibleProjects.length ? (
                <p className="text-muted">
                  Showing {visibleProjects.length} of {filtered.length}. Run{" "}
                  <span className="text-tech">projects --all</span> to inspect the full index.
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-accent">
              No project matched “{argument}”. Try a technology such as MCP, Go, React, or Python.
            </p>
          );
          break;
        }

        case "demos": {
          const filtered = demos.filter(
            (demo) =>
              !query ||
              [demo.id, demo.title, demo.category, ...demo.tech]
                .join(" ")
                .toLowerCase()
                .includes(query),
          );
          output = filtered.length ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {filtered.map((demo) => (
                <div key={demo.id} className="rounded border border-rule bg-wash p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-ink">{demo.title}</p>
                    <span className="text-xs text-accent">{demo.category}</span>
                  </div>
                  <p className="mt-1 text-muted">{demo.description}</p>
                  <div className="mt-3">
                    <TerminalLink href={demo.path}>launch demo ↗</TerminalLink>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-accent">No demo matched “{argument}”.</p>
          );
          break;
        }

        case "logs":
          output = (
            <div className="space-y-3">
              {timeline.map((entry) => (
                <div
                  key={entry.id}
                  className="grid gap-1 border-l border-accent/30 pl-4 sm:grid-cols-[64px_1fr]"
                >
                  <span className="text-accent">{entry.timestamp}</span>
                  <div>
                    <p className="font-semibold text-ink">{entry.title}</p>
                    <p className="text-muted">{entry.body}</p>
                  </div>
                </div>
              ))}
            </div>
          );
          break;

        case "blog":
          output = (
            <p>
              Engineering notes, system-design writeups, and project deep dives:{" "}
              <TerminalLink href="/blog">open /blog ↗</TerminalLink>
            </p>
          );
          break;

        case "contact":
          output = (
            <div className="space-y-2">
              <p>
                <span className="inline-block w-24 text-muted">Email</span>
                <TerminalLink href={`mailto:${SITE.email}`}>{SITE.email}</TerminalLink>
              </p>
              <p>
                <span className="inline-block w-24 text-muted">GitHub</span>
                <TerminalLink href={SITE.github}>{SITE.githubHandle}</TerminalLink>
              </p>
              <p>
                <span className="inline-block w-24 text-muted">LinkedIn</span>
                <TerminalLink href={SITE.linkedin}>{SITE.linkedinHandle}</TerminalLink>
              </p>
            </div>
          );
          break;

        case "resume":
          output = (
            <p>
              <TerminalLink href={SITE.resumeUrl}>open public resume ↗</TerminalLink>
            </p>
          );
          break;

        case "open": {
          const target = argument.toLowerCase();
          const project = projects.find((item) => item.title.toLowerCase().includes(target));
          const demoId = target.startsWith("demo:") ? target.slice(5) : target;
          const demo = demos.find(
            (item) => item.id === demoId || item.title.toLowerCase().includes(demoId),
          );
          if (!target)
            output = (
              <p className="text-negative">
                open: missing target. Try `open blog`, `open resume`, or `open demo:rate-limiter`.
              </p>
            );
          else if (target === "blog")
            output = <TerminalLink href="/blog">resolved → /blog ↗</TerminalLink>;
          else if (target === "resume")
            output = <TerminalLink href={SITE.resumeUrl}>resolved → resume ↗</TerminalLink>;
          else if (demo)
            output = <TerminalLink href={demo.path}>resolved → {demo.title} ↗</TerminalLink>;
          else if (project)
            output = <TerminalLink href={project.link}>resolved → {project.title} ↗</TerminalLink>;
          else output = <p className="text-accent">open: could not resolve “{argument}”.</p>;
          break;
        }

        case "curl":
          if (argument === "/health")
            output = (
              <JsonOutput
                value={{
                  status: "ok",
                  service: "engineering-console",
                  version: "2.0.0",
                  network: networkState,
                }}
              />
            );
          else if (argument === "/api/profile")
            output = (
              <JsonOutput
                value={{
                  name: "Devansh Dubey",
                  role: "Software Engineer",
                  focus: ["AI infrastructure", "backend systems", "developer tooling"],
                }}
              />
            );
          else if (argument === "/api/stack")
            output = (
              <JsonOutput
                value={Object.fromEntries(
                  skillCategories.map((category) => [category.title, category.items]),
                )}
              />
            );
          else
            output = (
              <p className="text-negative">
                curl: endpoint not found. Available: /health, /api/profile, /api/stack
              </p>
            );
          break;

        case "game":
          if (argument === "2048" || argument === "tetris") {
            output = (
              <p className="text-positive">
                Launching {argument}. Press Q or Escape to return to the console.
              </p>
            );
            setActiveGame(argument);
          } else
            output = <p className="text-accent">Available games: `game 2048`, `game tetris`</p>;
          break;

        default:
          output = (
            <p className="text-negative">
              zsh: command not found: {requestedCommand}. Run{" "}
              <span className="text-tech">help</span> to inspect the command index.
            </p>
          );
      }

      addEntry(raw, pathAtExecution, output);
      setCommandHistory((previous) => [...previous.slice(-49), raw]);
      setHistoryCursor(null);
      setCommand("");
    },
    [addEntry, commandHistory, currentPath, networkState, renderHelp, startedAt, visitorInfo],
  );

  const exitGame = useCallback(() => {
    setActiveGame(null);
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      executeCommand(command);
    },
    [command, executeCommand],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!commandHistory.length) return;
        const next =
          historyCursor === null ? commandHistory.length - 1 : Math.max(0, historyCursor - 1);
        setHistoryCursor(next);
        setCommand(commandHistory[next]);
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (historyCursor === null) return;
        const next = historyCursor + 1;
        if (next >= commandHistory.length) {
          setHistoryCursor(null);
          setCommand("");
        } else {
          setHistoryCursor(next);
          setCommand(commandHistory[next]);
        }
        return;
      }
      if (event.key === "Tab" && !event.shiftKey && command && !/\s/.test(command)) {
        const tokens = tokenize(command);
        if (tokens.length <= 1) {
          const partial = tokens[0]?.toLowerCase() ?? "";
          const matches = commandNames.filter((name) => name.startsWith(partial));
          if (!matches.length) return;
          event.preventDefault();
          if (matches.length === 1) setCommand(`${matches[0]} `);
          else if (matches.length > 1)
            addEntry(
              command || "<tab>",
              currentPath,
              <p className="text-tech">{matches.join("  ")}</p>,
            );
        }
        return;
      }
      if (event.key.toLowerCase() === "l" && event.ctrlKey) {
        event.preventDefault();
        setEntries([]);
        return;
      }
      if (event.key.toLowerCase() === "c" && event.ctrlKey) {
        event.preventDefault();
        if (command) addEntry(command, currentPath, <p className="text-muted">^C</p>);
        setCommand("");
      }
    },
    [addEntry, command, commandHistory, currentPath, historyCursor],
  );

  const networkColor =
    networkState === "online"
      ? "text-positive"
      : networkState === "limited"
        ? "text-accent"
        : "text-muted";
  const prompt = useMemo(
    () => (
      <span className="whitespace-nowrap">
        <span className="font-semibold text-positive">devansh</span>
        <span className="text-muted">@</span>
        <span className="font-semibold text-tech">portfolio</span>
        <span className="mx-1 text-muted">:</span>
        <span className="text-accent">{compactPath}</span>
        <ChevronRight className="ml-1 inline h-3.5 w-3.5 text-tech" />
      </span>
    ),
    [compactPath],
  );

  return (
    <div className="frame flex h-[calc(100dvh-var(--nav-height))] min-h-[28rem] flex-col font-mono text-sm">
      <header className="flex items-center justify-between gap-3 border-b border-rule py-4">
        <h1 className="flex items-center gap-2 text-base font-medium">
          <TerminalIcon aria-hidden className="h-5 w-5 text-tech" /> Terminal
        </h1>
        <span className={`flex items-center gap-1.5 text-xs ${networkColor}`}>
          <Network aria-hidden className="h-4 w-4" /> {networkState}
        </span>
      </header>
      <div
        ref={terminalRef}
        role="log"
        aria-live="polite"
        onClick={(event) => {
          if (
            !(event.target as Element).closest("a,button") &&
            !activeGame &&
            !window.getSelection()?.toString()
          )
            inputRef.current?.focus();
        }}
        className="min-h-0 flex-1 cursor-text overflow-y-auto py-6 [overflow-wrap:anywhere]"
      >
        {!entries.length && !activeGame ? (
          <section className="mb-8 space-y-5">
            <div className="max-w-xl">
              <p className="mb-3 text-tech">devansh@portfolio:~</p>
              <p className="leading-relaxed">
                Type <strong>help</strong> for commands, <strong>ls</strong> to browse files or{" "}
                <strong>demos</strong> to see the experiments. Try <strong>game 2048</strong> for a
                break.
              </p>
            </div>
            <div>
              <p className="mb-2 text-xs text-muted">Suggested commands</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      executeCommand(suggestion);
                    }}
                    className="rounded-md border border-rule bg-wash min-h-11 px-3 py-1.5 text-sm text-muted transition hover:border-tech/30 hover:bg-tech/[0.06] hover:text-tech"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {activeGame ? (
          <div className="mb-6 overflow-auto rounded bg-[#12171c] p-4 text-neutral-200 [overflow-wrap:normal]">
            <button type="button" onClick={exitGame} className="mb-2 min-h-11 px-3 underline">
              Exit game
            </button>
            {activeGame === "2048" ? (
              <Terminal2048 onExit={exitGame} />
            ) : (
              <TerminalTetris onExit={exitGame} />
            )}
          </div>
        ) : null}

        <div className="space-y-5">
          {entries.map((entry) => (
            <article key={entry.id} className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-positive">devansh</span>
                <span className="text-muted">@</span>
                <span className="font-semibold text-tech">portfolio</span>
                <span className="text-muted">:</span>
                <span className="text-accent">{displayPath(entry.path)}</span>
                <ChevronRight className="h-3.5 w-3.5 text-tech" />
                <span className="text-ink">{entry.command}</span>
              </div>
              <div className="pl-0 text-xs leading-relaxed text-ink sm:pl-4">{entry.output}</div>
            </article>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="border-t border-rule">
        <div className="flex items-center gap-2 py-2">
          <div className="hidden text-xs sm:block">{prompt}</div>
          <ChevronRight className="h-4 w-4 shrink-0 text-tech sm:hidden" />
          <label htmlFor="terminal-command" className="sr-only">
            Terminal command
          </label>
          <input
            id="terminal-command"
            ref={inputRef}
            value={command}
            onChange={(event) => {
              setCommand(event.target.value);
              setHistoryCursor(null);
            }}
            onKeyDown={handleKeyDown}
            className="min-w-0 flex-1 bg-transparent text-base text-ink caret-tech focus-visible:outline-tech placeholder:text-muted"
            placeholder="Type a command…"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <span className="hidden text-xs text-muted md:block">
            TAB complete · ↑↓ history · CTRL+L clear
          </span>
          <button
            type="submit"
            aria-label="Run command"
            disabled={!command.trim()}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-rule bg-wash text-tech transition hover:border-tech/30 hover:bg-tech/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      <footer className="hidden border-t border-rule sm:block bg-wash">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-1.5 text-xs text-muted">
          <div className="flex items-center gap-4">
            <span className="text-tech">portfolio/main</span>
            <span>{compactPath}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{entries.length} outputs</span>
            <span className={networkColor}>{networkState}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
