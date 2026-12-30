# Changelog

## [Unreleased] — 2026-12-30

### Added

- **Goal Templates (`/templates`)**: 9 role templates totaling 100% weightage (incl. Solution Architect) with one-click load into `/feedback` (manager/HR only).
- **Employee Self-Evaluation (`/me`)**: Two-column workspace with goal sidebar, 5-level rating cards (`Not Achieved` → `Significantly Exceeded`), inline validation, Review All dialog, and Overall Self-Assessment card.
- **UI & Feedback**: Added `RatingLoader`, arched 5-star `FeedbackResult` modal, and Settings toggle (`Animated result` vs `Compact toast`).
- **Tooling & Docs**: Added Husky + ESLint pre-commit checks, `src/theme/breakpoints.js` + `mediaQueries`, `AGENT.md`, and TanStack React Query project member mutations.

### Changed

- **Projects (`/projects`)**: Redesigned compact table and grid views with highlighted client badge, overlapping avatars, and member delete confirmation.
- **Feedback Workflow (`/feedback`)**: 4-stage MUI `Stepper` with repeatable 100%-weightage goals, auto-rebalance on delete, and upgraded manager review view.
- **Login & Auth**: Unified centered sign-in-only login page and per-tab `sessionStorage` auth.
- **Server & Structure**: Updated API URL to `http://203.88.119.83:8081/api/v1` with Vite `/api` dev proxy; split large files to stay ≤ 600 lines.

### Fixed

- Aligned `src/services/api.js` endpoints with live OpenAPI (`/settings`, `/settings/workflow`, `/reviews/periods`, `/notifications/read-all`); stopped calling unsupported `/reviews/history`, `/insights/signals`, and `/goal-plans`.
- Fixed missing stars in `FeedbackResult`, Weightage label overlap, blank initial goal weightage (`0%`), `cardStatItem` neutral crash, `AvatarGroup` overlap, and ESLint errors.

### Removed

- Removed AI communication insights panel from `/feedback`, Templates access for employees, and empty-state buttons on `/projects`.
