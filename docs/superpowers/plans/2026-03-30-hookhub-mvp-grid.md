# HookHub MVP Grid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the HookHub main page — a filterable grid of Claude Code hook cards powered by static JSON data.

**Architecture:** Server component (`page.tsx`) imports static hook data and renders a header + a client boundary component (`HookCatalog`). `HookCatalog` manages category filter state and renders `CategoryFilter` pills + a grid of `HookCard` components. The spec lists `HookGrid` and `HookCard` as server components, but since they receive filtered data from client state, they'll live inside the client boundary — this is the standard Next.js 16 composition pattern.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4

**Spec:** `memory/spec/CLAUDE.md`

---

### File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `data/hooks.json` | Create | Static seed data (~12 hooks) |
| `app/components/HookCard.tsx` | Create | Single hook card: name, badge, description, author, repo link |
| `app/components/CategoryFilter.tsx` | Create | Horizontal pill bar for category filtering |
| `app/components/HookCatalog.tsx` | Create | `'use client'` wrapper — owns filter state, renders CategoryFilter + grid of HookCards |
| `app/page.tsx` | Replace | Server component — imports data, renders header + HookCatalog |
| `app/layout.tsx` | Modify | Update metadata title/description for HookHub |
| `app/globals.css` | Modify | Add category badge color variables |

---

### Task 1: Create seed data

**Files:**
- Create: `data/hooks.json`

- [ ] **Step 1: Create the data directory and hooks.json**

```json
[
  {
    "id": "block-dangerous-commands",
    "name": "Block Dangerous Commands",
    "category": "PreToolUse",
    "description": "Prevents execution of destructive shell commands like rm -rf, DROP TABLE, and fork bombs before they run.",
    "repoUrl": "https://github.com/karanb192/claude-code-hooks",
    "author": "karanb192"
  },
  {
    "id": "protect-env-files",
    "name": "Protect .env Files",
    "category": "PreToolUse",
    "description": "Blocks any tool from reading or modifying .env files and other secret-containing files.",
    "repoUrl": "https://github.com/karanb192/claude-code-hooks",
    "author": "karanb192"
  },
  {
    "id": "prevent-package-lock-edit",
    "name": "Prevent Package Lock Edits",
    "category": "PreToolUse",
    "description": "Stops direct edits to package-lock.json, yarn.lock, and other lockfiles — changes should come from package managers only.",
    "repoUrl": "https://github.com/carlrannaberg/claudekit",
    "author": "carlrannaberg"
  },
  {
    "id": "auto-format-on-write",
    "name": "Auto-Format on Write",
    "category": "PostToolUse",
    "description": "Runs Prettier on every file after Claude writes or edits it, keeping code style consistent automatically.",
    "repoUrl": "https://github.com/disler/claude-code-hooks-mastery",
    "author": "disler"
  },
  {
    "id": "auto-lint-fix",
    "name": "Auto Lint Fix",
    "category": "PostToolUse",
    "description": "Runs ESLint --fix on files after they are modified, catching and correcting style issues immediately.",
    "repoUrl": "https://github.com/disler/claude-code-hooks-mastery",
    "author": "disler"
  },
  {
    "id": "auto-stage-changes",
    "name": "Auto Stage Changes",
    "category": "PostToolUse",
    "description": "Automatically stages modified files in git after each write or edit, so changes are ready to commit.",
    "repoUrl": "https://github.com/karanb192/claude-code-hooks",
    "author": "karanb192"
  },
  {
    "id": "load-project-context",
    "name": "Load Project Context",
    "category": "SessionStart",
    "description": "Injects a project summary, recent git log, and open TODOs into context when a session begins.",
    "repoUrl": "https://github.com/disler/claude-code-hooks-mastery",
    "author": "disler"
  },
  {
    "id": "refresh-envrc",
    "name": "Refresh .envrc on Start",
    "category": "SessionStart",
    "description": "Reloads direnv environment variables at session start so Claude always has fresh env context.",
    "repoUrl": "https://github.com/carlrannaberg/claudekit",
    "author": "carlrannaberg"
  },
  {
    "id": "run-tests-before-stop",
    "name": "Run Tests Before Stop",
    "category": "Stop",
    "description": "Runs the project test suite when Claude is about to finish, ensuring no broken tests are left behind.",
    "repoUrl": "https://github.com/disler/claude-code-hooks-mastery",
    "author": "disler"
  },
  {
    "id": "commit-summary-on-stop",
    "name": "Commit Summary on Stop",
    "category": "Stop",
    "description": "Generates a summary of all changes made during the session and saves it as a markdown file before stopping.",
    "repoUrl": "https://github.com/karanb192/claude-code-hooks",
    "author": "karanb192"
  },
  {
    "id": "desktop-notification",
    "name": "Desktop Notification",
    "category": "Notification",
    "description": "Sends a native OS desktop notification when Claude needs your attention or is waiting for permission.",
    "repoUrl": "https://github.com/karanb192/claude-code-hooks",
    "author": "karanb192"
  },
  {
    "id": "slack-notification",
    "name": "Slack Notification",
    "category": "Notification",
    "description": "Posts a message to a Slack channel when Claude requires input, so you can monitor from anywhere.",
    "repoUrl": "https://github.com/disler/claude-code-hooks-mastery",
    "author": "disler"
  },
  {
    "id": "prompt-logger",
    "name": "Prompt Logger",
    "category": "UserPromptSubmit",
    "description": "Logs every user prompt to a local file with timestamps for auditing and review purposes.",
    "repoUrl": "https://github.com/disler/claude-code-hooks-mastery",
    "author": "disler"
  },
  {
    "id": "auto-reload-on-config-change",
    "name": "Auto Reload on Config Change",
    "category": "FileChanged",
    "description": "Watches .envrc and config files for changes and automatically reloads environment variables when they update.",
    "repoUrl": "https://github.com/carlrannaberg/claudekit",
    "author": "carlrannaberg"
  }
]
```

- [ ] **Step 2: Verify JSON is valid**

Run: `node -e "require('./data/hooks.json'); console.log('Valid JSON')"`
Expected: `Valid JSON`

- [ ] **Step 3: Commit**

```bash
git add data/hooks.json
git commit -m "feat: add seed hook data (14 curated hooks across 7 categories)"
```

---

### Task 2: Create HookCard component

**Files:**
- Create: `app/components/HookCard.tsx`

- [ ] **Step 1: Create the components directory and HookCard**

`app/components/HookCard.tsx`:

```tsx
interface Hook {
  id: string;
  name: string;
  category: string;
  description: string;
  repoUrl: string;
  author: string;
}

const categoryColors: Record<string, string> = {
  PreToolUse: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  PostToolUse: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  SessionStart: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Stop: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Notification: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  UserPromptSubmit: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  FileChanged: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

export default function HookCard({ hook }: { hook: Hook }) {
  const badgeClass = categoryColors[hook.category] ?? "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";

  return (
    <a
      href={hook.repoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col gap-3 rounded-xl border border-black/[.08] p-5 transition-shadow hover:shadow-md dark:border-white/[.12]"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-tight">{hook.name}</h3>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}>
          {hook.category}
        </span>
      </div>
      <p className="flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {hook.description}
      </p>
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500">
        <span>by {hook.author}</span>
        <span className="font-medium text-zinc-900 dark:text-zinc-200">View on GitHub &rarr;</span>
      </div>
    </a>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/components/HookCard.tsx
git commit -m "feat: add HookCard component with category color badges"
```

---

### Task 3: Create CategoryFilter component

**Files:**
- Create: `app/components/CategoryFilter.tsx`

- [ ] **Step 1: Create CategoryFilter**

`app/components/CategoryFilter.tsx`:

```tsx
"use client";

const categories = [
  "All",
  "PreToolUse",
  "PostToolUse",
  "SessionStart",
  "Stop",
  "Notification",
  "UserPromptSubmit",
  "FileChanged",
];

export default function CategoryFilter({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (category: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelect(category)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            selected === category
              ? "bg-foreground text-background"
              : "bg-black/[.05] text-zinc-700 hover:bg-black/[.1] dark:bg-white/[.07] dark:text-zinc-300 dark:hover:bg-white/[.12]"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/components/CategoryFilter.tsx
git commit -m "feat: add CategoryFilter client component with pill buttons"
```

---

### Task 4: Create HookCatalog client wrapper

**Files:**
- Create: `app/components/HookCatalog.tsx`

This is the `'use client'` boundary that owns filter state and composes CategoryFilter + the card grid. The spec's `HookGrid` responsibility (rendering the grid) is handled here directly — a separate `HookGrid` component would be a passthrough wrapper with no logic of its own.

- [ ] **Step 1: Create HookCatalog**

`app/components/HookCatalog.tsx`:

```tsx
"use client";

import { useState } from "react";
import CategoryFilter from "./CategoryFilter";
import HookCard from "./HookCard";

interface Hook {
  id: string;
  name: string;
  category: string;
  description: string;
  repoUrl: string;
  author: string;
}

export default function HookCatalog({ hooks }: { hooks: Hook[] }) {
  const [selected, setSelected] = useState("All");

  const filtered = selected === "All" ? hooks : hooks.filter((h) => h.category === selected);

  return (
    <>
      <CategoryFilter selected={selected} onSelect={setSelected} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((hook) => (
          <HookCard key={hook.id} hook={hook} />
        ))}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/components/HookCatalog.tsx
git commit -m "feat: add HookCatalog client wrapper with filter state"
```

---

### Task 5: Wire up page.tsx and update layout metadata

**Files:**
- Replace: `app/page.tsx`
- Modify: `app/layout.tsx:15-18` (metadata)

- [ ] **Step 1: Replace page.tsx**

`app/page.tsx`:

```tsx
import hooks from "@/data/hooks.json";
import HookCatalog from "./components/HookCatalog";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight">HookHub</h1>
        <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
          Discover Claude Code Hooks
        </p>
      </header>
      <main className="flex flex-col gap-6">
        <HookCatalog hooks={hooks} />
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Update layout.tsx metadata**

Change lines 15-18 in `app/layout.tsx`:

```tsx
export const metadata: Metadata = {
  title: "HookHub",
  description: "Discover open-source Claude Code hooks",
};
```

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx app/layout.tsx
git commit -m "feat: wire up main page with header and HookCatalog"
```

---

### Task 6: Verify

- [ ] **Step 1: Run dev server and check the page**

Run: `npm run dev`

Open http://localhost:3000 and verify:
- Header shows "HookHub" + "Discover Claude Code Hooks"
- All 14 hooks display in a grid
- Each card shows name, category badge (colored), description, author, "View on GitHub"

- [ ] **Step 2: Test category filtering**

Click each category pill tab:
- "PreToolUse" → 3 cards
- "PostToolUse" → 3 cards
- "SessionStart" → 2 cards
- "Stop" → 2 cards
- "Notification" → 2 cards
- "UserPromptSubmit" → 1 card
- "FileChanged" → 1 card
- "All" → 14 cards

- [ ] **Step 3: Test card links**

Click any card → should open the GitHub repo URL in a new tab.

- [ ] **Step 4: Test responsive layout**

Resize browser:
- < 640px → 1 column
- 640px-1023px → 2 columns
- >= 1024px → 3 columns

- [ ] **Step 5: Test dark mode**

Toggle OS dark mode → colors should adapt (dark backgrounds, light text, badge colors adjust).

- [ ] **Step 6: Build and lint**

Run: `npm run build`
Expected: Build succeeds with no errors.

Run: `npm run lint`
Expected: No lint errors.

- [ ] **Step 7: Commit any fixes if needed, then final commit**

```bash
git add -A
git commit -m "feat: HookHub MVP - filterable grid of Claude Code hooks"
```
