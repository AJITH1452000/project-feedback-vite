# AGENT.md — ProFeed Project Feedback System

This document is the overall architecture, workflow, coding convention, and React Hooks reference for agents and developers working in this repository.

---

## 1. Tech Stack

- **Build tool:** Vite 6 (`vite.config.js`)
- **UI library:** React 18 + MUI v7 (`@mui/material`, `@mui/icons-material`, `@mui/x-charts`)
- **Icons:** `lucide-react`
- **Routing:** `react-router-dom` v6
- **Server state / caching:** TanStack React Query v5 (`@tanstack/react-query`)
- **Real-time:** `socket.io-client`
- **Styling:** Emotion (`@emotion/react`, `@emotion/styled`) via MUI `sx` prop + design tokens

---

## 2. Project Structure

```text
src/
├── app/
│   └── App.jsx                  # Route definitions, role guards, Suspense fallback
├── components/
│   ├── common/                  # Shared UI blocks (PageHeader, SectionCard, Pill, UserAvatar,
│   │                            #   ScoreBadge, EmptyState, FilterChips, ResponsiveTable,
│   │                            #   PageLoader, RatingLoader)
│   ├── cycles/                  # Appraisal cycle dialog
│   ├── goals/                   # Goal cards, dialogs, rating & history views
│   ├── layout/                  # AppLayout, Sidebar, TopBar
│   ├── project/                 # ProjectDialog
│   ├── review/                  # DimensionRating, QuickReviewDialog
│   └── users/                   # UserDialog
├── config/
│   └── navigation.js            # Role-based nav items and homePathFor(user)
├── context/
│   ├── AuthContext.jsx          # Session restore, login, logout, role helpers
│   ├── DataContext.jsx          # Workspace cache bridge + Socket.IO listeners
│   ├── ThemeModeContext.jsx     # Light / dark mode state
│   └── ToastContext.jsx         # Snackbar notifications
├── data/
│   ├── constants.js             # Rating dimensions, flags, periods, durations
│   ├── cycles.js                # Appraisal cycle helpers
│   ├── goals.js                 # Goal workflow rules
│   ├── reviewWorkflow.js        # Client-side pending review workflow store (localStorage)
│   └── selectors.js             # Pure helpers (avg, f1, findUser, projectStats, formatDate…)
├── hooks/
│   └── queries/
│       ├── workspace.js         # Main workspace useQuery + useUpdateWorkspace + queryKeys
│       ├── projects.js          # useAddProjectMember, useRemoveProjectMember (optimistic)
│       ├── goals.js             # Goal & goal-plan mutations
│       ├── users.js             # User directory mutations
│       └── cycles.js            # Appraisal cycle mutations
├── lib/
│   └── queryClient.js           # Shared QueryClient configuration
├── pages/
│   ├── auth/Login.jsx           # Sign-in page (defaults to login view)
│   ├── cycles/Cycles.jsx
│   ├── dashboard/Dashboard.jsx
│   ├── feedback/                # Feedback.jsx, CreateReviewForm.jsx, AiInsightsPanel.jsx, ReviewExtras.jsx
│   ├── goals/                   # Goals.jsx, GoalPlan.jsx, TeamGoals.jsx
│   ├── hr/HrReview.jsx
│   ├── people/People.jsx
│   ├── profile/MyPerformance.jsx # Employee portal (/me) — pending evaluations & history
│   ├── projects/Projects.jsx    # Grid cards + compact table view + team management
│   ├── reports/Reports.jsx
│   ├── settings/Settings.jsx
│   ├── users/Users.jsx
│   └── NotFound.jsx
├── services/
│   ├── api.js                   # HTTP client, token refresh, REST endpoints
│   └── ratingHeuristic.js       # Client-side rating helpers
├── styles/
│   ├── common.js                # Shared sx style maps (page, grid, card, pill, table, form)
│   ├── layout.js                # Shell, sidebar, topbar styles
│   ├── login.js                 # Login page styles
│   └── pages.js                 # Page-specific sx style maps
├── theme/
│   ├── theme.js                 # MUI theme builder
│   └── tokens.js                # ONLY place raw colors, fonts, radii, shadows, breakpoints live
└── main.jsx                     # App bootstrap (QueryClientProvider, Theme, Auth, Data)
```

---

## 3. Core Conventions

1. **Design tokens only — no hardcoded colors in components**
   - Always reference palette paths (`'primary.main'`, `'surface.border'`, `'text.secondary'`) or theme callbacks (`(theme) => ...`).
   - Put reusable style maps in `src/styles/common.js` or `src/styles/pages.js`.
   - Note: `neutral` is **not** a key on `theme.palette` — guard dynamic palette lookups with `tone && theme.palette[tone] ? theme.palette[tone].main : theme.palette.text.disabled`.
2. **TanStack React Query for all server data & mutations**
   - Never call `services/api.js` mutations directly inside page components when a hook can be used.
   - Follow `src/hooks/queries/projects.js` and `goals.js`: use `useMutation` with optimistic cache updates (`onMutate`), rollback (`onError`), and `invalidateQueries` (`onSettled`) where needed.
   - Workspace query keys are scoped by role and user ID (`queryKeys.workspace(user)`).
3. **Auth sessions are per-tab (`sessionStorage`)**
   - `src/services/api.js` stores `accessToken`, `refreshToken`, and `user` in `sessionStorage` (no `BroadcastChannel` login overwrite), allowing Manager and Employee accounts to stay signed in simultaneously in two tabs of the same browser.
4. **Loading indicator**
   - `PageLoader` wraps `RatingLoader` and syncs automatically with MUI `theme.palette.mode` (`light` / `dark`), centered in both full-screen and section modes.
5. **Login page**
   - `src/pages/auth/Login.jsx` opens directly on the **Sign in** form (`view = 'login'`); the sign-up / workspace setup toggle is commented out.

---

## 4. Key Feature Workflows

### Projects (`/projects`)
- **Table view (`list`):** Compact rows with icon-labeled headers (`Project`, `Client`, `Lead`, `Members`, `Progress`, `Actions`), monogram badges, overlapping `AvatarGroup` (CSS `:last-of-type { ml: 0 }` because MUI uses `row-reverse`), progress bar, and expandable inline team drawer.
- **Grid view (`grid`):** Uniform full-height cards with monogram badge, priority & rating pills, highlighted `Client: <name>` badge, date range, progress bar, dot-separated counts (`done`, `pending`, `flagged`), lead info, and overlapping avatars. Clicking a card opens the **Team & Feedback** dialog.
- **Member management:**
  - Add member: `useAddProjectMember()` → `POST /api/v1/projects/{project_id}/members`
  - Remove member: `useRemoveProjectMember()` → `DELETE /api/v1/projects/{project_id}/members/{employee_id}` (with confirmation dialog)

### Project Feedback 4-Stage Workflow (`/feedback` ↔ `/me`)
1. **Step 1 — Manager fills review form (`/feedback`):**
   - Selects Employee, Project, Duration, Period, Reviewer, Role.
   - Adds repeatable **Goal rows**, each with:
     - **Goal description**
     - **Expectation**
     - **Weightage (%)**
   - **Validation:** Overall weightage across all goals **must equal exactly 100%** before clicking **Send to employee**.
2. **Step 2 — Employee evaluation (`/me`):**
   - Employee views assigned goals and manager notes under **Pending project evaluations** and submits their self-evaluation.
3. **Step 3 — Manager accepts or rejects (`/feedback`):**
   - Manager clicks an item in **In-progress reviews** to view the full feedback and submitted evaluation.
   - **Reject & return to employee** sends it back to Step 2 with an optional rejection note.
   - **Accept & unlock rating** moves the item to Step 4.
4. **Step 4 — Performance rating & finalize (`/feedback`):**
   - Unlocks optional AI suggestions, 4 star rating dimensions, overall score badge, delivery flags, discussion checkbox, and **Submit final review** (persists to `POST /api/v1/reviews`).

> **Note:** Pending workflow state in `src/data/reviewWorkflow.js` is currently stored in `localStorage` (shared across tabs of the **same browser** only). Cross-browser sync (e.g. Edge ↔ Chrome) requires backend API endpoints for pending reviews.

---

## 5. React Hooks Reference & Examples

Use the right hook for the job, and always follow the **Rules of Hooks**:
- Only call hooks at the **top level** of React components or custom hooks (never inside loops, conditions, or nested functions).
- Include every reactive value referenced inside `useEffect`, `useMemo`, and `useCallback` in the dependency array.

### 1. `useState` — Local component state
Use for form inputs, modal open/close flags, selected tabs, view toggles, and UI filters.

```jsx
import { useState } from 'react';

function ProjectsToolbar() {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [priority, setPriority] = useState('All');

  // Functional updater when new state depends on previous state:
  const toggleView = () => setViewMode((cur) => (cur === 'grid' ? 'list' : 'grid'));

  return (
    <button type="button" onClick={toggleView}>
      Current: {viewMode} ({priority})
    </button>
  );
}
```

**Used in this repo:** `Projects.jsx` (`viewMode`, `expandedId`, `teamProjectId`), `CreateReviewForm.jsx` (`goals`, `scores`, `flags`, `activeId`), `MyPerformance.jsx` (`drafts`, `errors`).

---

### 2. `useEffect` — Side effects & external subscriptions
Use to sync with browser APIs (`localStorage` events, `window` listeners, Socket.IO, timers, document title) or synchronize derived external state. Always return a **cleanup function** for listeners/subscriptions.

```jsx
import { useEffect, useState } from 'react';

function useSyncedWorkflows() {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('workflows') || '[]'));

  useEffect(() => {
    const sync = () => setItems(JSON.parse(localStorage.getItem('workflows') || '[]'));
    window.addEventListener('storage', sync);

    // Cleanup prevents memory leaks when component unmounts:
    return () => {
      window.removeEventListener('storage', sync);
    };
  }, []);

  return items;
}
```

**Used in this repo:** `DataContext.jsx` (Socket.IO connect/disconnect & 401 logout), `reviewWorkflow.js` (`storage` + custom event sync), `CreateReviewForm.jsx` (syncing active step with `ReviewWorkflow`).

---

### 3. `useMemo` — Memoize expensive derived values
Use to avoid recalculating filtered/sorted lists, totals, or lookup objects on unrelated re-renders. Do **not** use it for trivial expressions.

```jsx
import { useMemo } from 'react';

function GoalsTotal({ goals, projects, priority, query }) {
  const totalWeightage = useMemo(
    () => goals.reduce((sum, g) => sum + (Number(g.weightage) || 0), 0),
    [goals],
  );

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => priority === 'All' || p.pr === priority)
      .filter((p) => !q || `${p.n} ${p.c}`.toLowerCase().includes(q));
  }, [projects, priority, query]);

  return <span>Total: {totalWeightage}% · Matches: {filteredProjects.length}</span>;
}
```

**Used in this repo:** `Projects.jsx` (`filtered`, `availableEmployees`, `teamProject`), `CreateReviewForm.jsx` (`totalWeightage`, `memberProjects`, `activeWorkflow`), `ResponsiveTable.jsx` (`sorted`).

---

### 4. `useCallback` — Stable function references
Use when passing callbacks to memoized children, context providers, or `useEffect` dependency arrays.

```jsx
import { useCallback, useState } from 'react';

function FeedbackPage() {
  const [quote, setQuote] = useState('');

  // Reference stays stable across re-renders:
  const clearQuote = useCallback(() => setQuote(''), []);

  return <button type="button" onClick={clearQuote}>Clear quote</button>;
}
```

**Used in this repo:** `Feedback.jsx` (`clearQuote`), `AuthContext.jsx` (`check`, `signedIn`, `login`, `logout`), `workspace.js` (`useUpdateWorkspace`).

---

### 5. `useRef` — Mutable values & DOM references (no re-render)
Use for focusing inputs, scrolling to sections, storing timer/abort IDs, or tracking previous values **without triggering a re-render**.

```jsx
import { useRef } from 'react';

function SearchFocusExample() {
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  const focusSearch = () => {
    inputRef.current?.focus();
  };

  const startDebounce = (fn) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(fn, 300);
  };

  return (
    <>
      <input ref={inputRef} placeholder="Search projects…" onChange={() => startDebounce(() => {})} />
      <button type="button" onClick={focusSearch}>Focus</button>
    </>
  );
}
```

**When to use `useRef` vs `useState`:**
- If changing the value should **update the UI** → use `useState`.
- If changing the value should **not re-render** (DOM node, timer ID, mutable instance) → use `useRef`.

---

### 6. `useContext` — Read shared app context
Use via the custom wrapper hooks (`useAuth`, `useData`, `useToast`, `useThemeMode`) instead of importing raw contexts.

```jsx
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function Example() {
  const { user } = useAuth();
  const { projects } = useData();
  const { notify } = useToast();

  return (
    <button type="button" onClick={() => notify(`Hello ${user.name} (${projects.length} projects)`)}>
      Greet
    </button>
  );
}
```

---

### 7. `useId` — Collision-free SVG / accessibility IDs
Use for generating unique IDs for SVG `<defs>` gradients, filters, or ARIA attributes when a component may mount multiple times.

```jsx
import { useId } from 'react';

function BrandGradientIcon() {
  const id = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <defs>
        <linearGradient id={id}><stop stopColor="#5B4CF0" /><stop offset="1" stopColor="#0EA5B7" /></linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill={`url(#${id})`} />
    </svg>
  );
}
```

**Used in this repo:** `RatingLoader.jsx`.

---

### 8. TanStack React Query Hooks (`useQuery`, `useMutation`, `useQueryClient`)
Use for all server state (caching, loading, error handling, optimistic updates, retries, and invalidation).

```jsx
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../../services/api.js';

// Reading cached server data:
export function useProjects() {
  return useQuery({
    queryKey: ['workspace'],
    queryFn: ({ signal }) => api.fetchWorkspace(user, { signal }),
    select: (ws) => ws.projects,
  });
}

// Mutating server data with optimistic update + rollback:
export function useRemoveProjectMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, employeeId }) => api.removeProjectMember(projectId, employeeId),
    onMutate: async ({ projectId, employeeId }) => {
      await queryClient.cancelQueries({ queryKey: ['workspace'] });
      const previous = queryClient.getQueryData(['workspace']);
      queryClient.setQueryData(['workspace'], (cur) => ({
        ...cur,
        projects: cur.projects.map((p) => (
          p.id === projectId ? { ...p, t: p.t.filter((id) => id !== employeeId) } : p
        )),
      }));
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['workspace'], ctx.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace'] });
    },
  });
}
```

---

## 6. Commands

```bash
npm run dev       # Start Vite dev server (http://127.0.0.1:5173)
npm run build     # Production build into dist/
npm run preview   # Preview production build (http://127.0.0.1:4173)
```

> **Windows PowerShell note:** If `npm` is blocked by execution policy (`PSSecurityException`), use `npm.cmd run dev` / `npm.cmd run build`.
