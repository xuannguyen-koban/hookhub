# HookHub MVP - Design Spec

## Overview

HookHub is a browsable catalog of open-source Claude Code hooks. The MVP is a single-page application that displays community-curated hooks in a filterable grid, organized by hook event type.

## Problem

Claude Code hooks are a powerful feature but discovering useful community hooks requires searching across scattered GitHub repos, blog posts, and forum threads. HookHub provides a central place to browse and find hooks.

## Scope (MVP)

**In scope:**
- Display hooks in a responsive card grid
- Filter hooks by category (hook event type)
- Link each hook to its source GitHub repository
- Static JSON data source (no backend)
- Responsive layout with dark mode

**Out of scope (future):**
- Search functionality
- Hook detail pages
- User submissions / admin panel
- GitHub API integration
- Hook installation instructions
- Ratings, stars, or popularity metrics

## Data Model

Hooks are stored in `data/hooks.json` as an array of objects:

```json
[
  {
    "id": "block-dangerous-commands",
    "name": "Block Dangerous Commands",
    "category": "PreToolUse",
    "description": "Prevents execution of destructive shell commands like rm -rf, DROP TABLE, and other dangerous patterns.",
    "repoUrl": "https://github.com/karanb192/claude-code-hooks",
    "author": "karanb192"
  }
]
```

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | yes | URL-safe unique identifier |
| `name` | string | yes | Human-readable hook name |
| `category` | string | yes | Hook event type (see Categories) |
| `description` | string | yes | One-sentence description of what the hook does |
| `repoUrl` | string | yes | Link to the GitHub repository |
| `author` | string | yes | GitHub username of the hook author |

### Categories

Categories map to Claude Code hook event types:

| Category | Description |
|----------|-------------|
| `PreToolUse` | Runs before a tool call executes (can block it) |
| `PostToolUse` | Runs after a tool call succeeds |
| `SessionStart` | Runs when a session begins or resumes |
| `Stop` | Runs when Claude finishes responding |
| `Notification` | Runs when Claude needs user attention |
| `UserPromptSubmit` | Runs when user submits a prompt |
| `FileChanged` | Runs when a watched file changes on disk |

Additional categories can be added by extending this list as the hook ecosystem grows.

## Architecture

### Pages

**Home page (`app/page.tsx`)** - The only page. Renders the header, category filter, and hook grid.

### Components

All components live in `app/components/`:

| Component | Type | Purpose |
|-----------|------|---------|
| `CategoryFilter` | Client | Horizontal pill/tab bar for selecting a category. "All" is selected by default. |
| `HookGrid` | Server | Grid container that renders `HookCard` components. |
| `HookCard` | Server | Individual card displaying hook name, category badge, description, and author. Links to GitHub repo. |

### Data Flow

1. `page.tsx` imports hook data from `data/hooks.json`
2. Page renders `CategoryFilter` (client component for interactivity) and `HookGrid`
3. `CategoryFilter` manages selected category via React state (simple `useState`)
4. `HookGrid` receives filtered hooks and renders `HookCard` for each
5. `HookCard` renders as an `<a>` tag linking to the hook's `repoUrl` (opens in new tab)

### File Structure

```
app/
  page.tsx              # Home page - imports data, renders filter + grid
  layout.tsx            # Root layout (already exists)
  globals.css           # Global styles (already exists)
  components/
    CategoryFilter.tsx  # Client component - category tab bar
    HookGrid.tsx        # Grid container for cards
    HookCard.tsx        # Individual hook card
data/
  hooks.json            # Static hook data
```

## UI Design

### Layout

- **Header**: "HookHub" title + subtitle "Discover Claude Code Hooks"
- **Category filter**: Horizontal row of pill buttons below the header. "All" selected by default. Clicking a category filters the grid.
- **Grid**: Responsive card grid below the filter.
  - Mobile (< 640px): 1 column
  - Tablet (640px-1023px): 2 columns
  - Desktop (>= 1024px): 3 columns
- **Card**: Each card contains:
  - Hook name (bold, top)
  - Category badge (small colored pill)
  - Description (body text)
  - Author + "View on GitHub" link (bottom)

### Styling

- Tailwind CSS v4 utility classes (no config file, CSS-first)
- Dark mode via existing CSS variable system (`--background`, `--foreground`)
- Category badges use distinct colors per event type
- Cards have subtle border, hover shadow effect
- Geist font family (already configured)

## Seed Data

The MVP ships with a curated set of ~10-15 hooks sourced from known community repositories:

- `karanb192/claude-code-hooks` - Safety and automation hooks
- `disler/claude-code-hooks-mastery` - Lifecycle hooks
- `carlrannaberg/claudekit` - File guard and utility hooks
- Community hooks from blog posts and dev.to articles

Each hook entry will be manually reviewed for quality before inclusion.

## Verification

1. `npm run dev` - Page loads at localhost:3000 with all hooks displayed
2. Click each category filter tab - grid filters correctly
3. Click "All" - shows all hooks again
4. Click a hook card - opens correct GitHub repo in new tab
5. Resize browser - grid responds (1/2/3 columns)
6. Toggle dark mode (OS setting) - colors adapt
7. `npm run build` - Builds without errors
8. `npm run lint` - No lint errors
