# ProFeed — Performance & Project Feedback (Frontend)

React + Vite + MUI frontend for ProFeed. Connects to an external backend API configured via `.env`.

## Run

```bash
npm install
npm run dev          # Starts Vite dev server on http://127.0.0.1:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server (proxies `/api` and `/socket.io` to `API_PROXY_TARGET`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Configuration

Copy `.env.example` to `.env`:

```env
VITE_API_URL=/api/v1
API_PROXY_TARGET=http://192.168.0.10:8007
```

## Project structure

```text
src/
  app/App.jsx           routes, role guards, lazy pages
  services/api.js       HTTP client
  hooks/queries/        React Query cache + mutations
  context/              auth, workspace data + socket, theme, toasts
  data/                 constants and workflow rules
  pages/ · components/  UI
  theme/ · styles/      design tokens and sx style maps
legacy-ui/              previous UI, kept for reference (not built)
```

## Styling rules

- No hex/rgb colors or font names in components or `sx` — add a token in `src/theme/tokens.js`, then reference it.
- Breakpoints: `xs 0` · `sm 480` · `md 768` · `lg 1024` · `xl 1280` · `xxl 1600`.
- Every page is code-split with `React.lazy` and shows the branded `PageLoader` while loading.
