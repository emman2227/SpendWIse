# SpendWise Mobile — Step-by-Step Plan

A practical, stage-by-stage plan for building and wiring `apps/mobile` against the existing `apps/api` backend and `packages/shared` contracts. Complete each stage's checkpoint before moving to the next.

---

## Stage 0 — Baseline & UI Foundation _(done — pending simulator/device boot check)_

**Goal:** Ensure `apps/mobile` runs cleanly and the shared UI/theme layer is solid before wiring screens.

- [x] Verify `apps/mobile` tests (`15/15`), `tsc --noEmit`, and `lint` pass _(Expo Metro boot on simulator/device not yet run)_.
- [x] Verify theme tokens, `ThemeProvider`, and light/dark mode wiring in `apps/mobile/src/theme` and `apps/mobile/app/(tabs)/profile.tsx`.
- [x] Audit reusable UI primitives in `apps/mobile/src/components/ui` (`AppLogo`, `Badge`, `EmptyState`, `MetricCard`, `ProgressBar`, `Skeleton`, `SurfaceCard`).

**Checkpoint:** `vitest`, `tsc --noEmit`, and `eslint` all pass cleanly. Ready for Stage 1.

---

## Stage 1 — Live Auth & API Vertical Slice

**Goal:** Prove mobile-to-backend communication end-to-end once before building out all screens.

- [ ] Verify API base URL and environment config in `apps/mobile/src/lib/config` for simulators and physical devices.
- [ ] Wire `login` and `register` in `apps/mobile/app/(auth)` to `apps/api/src/modules/auth`.
- [ ] Verify token persistence (`apps/mobile/src/lib/auth/secure-storage.ts`), session state (`apps/mobile/src/store/session-store.ts`), and Bearer auth + token refresh (`apps/mobile/src/lib/api/client.ts`).
- [ ] Connect one live read on Dashboard (`apps/mobile/app/(tabs)/index.tsx`) via `use-dashboard.ts` instead of `mock-data.ts`.

**Checkpoint:** You can register/log in on mobile, restart the app while staying signed in, and see real dashboard data from `apps/api`.

---

## Stage 2 — Core Daily Flows (Dashboard, Expenses, Categories)

**Goal:** Deliver the everyday expense-tracking experience.

- [ ] **Dashboard** (`apps/mobile/app/(tabs)/index.tsx`): summary cards, recent activity, budget snapshot, and alerts (`use-dashboard.ts`, `use-alerts.ts`).
- [ ] **Expenses** (`apps/mobile/app/(tabs)/expenses.tsx`): expense list, search/filters, and add/edit/delete flows (`use-expenses.ts`).
- [ ] **Categories:** category picker and management modal/sub-screen (`use-categories.ts`).

**Checkpoint:** Full expense CRUD and live dashboard updates work end-to-end.

---

## Stage 3 — Budgets & Goals

**Goal:** Complete spending limits and savings goal tracking.

- [ ] **Budgets** (`apps/mobile/app/(tabs)/budgets.tsx`): progress bars, create/edit/delete budgets, and overspending indicators (`use-budgets.ts`).
- [ ] **Goals:** sub-screen/section linked from Budgets or Dashboard, with mobile API hooks matching `apps/api/src/modules/goals`.

**Checkpoint:** Users can track and update budgets and savings goals against live data.

---

## Stage 4 — Analytics & AI Insights

**Goal:** Bring SpendWise's forecasting, anomaly detection, and AI insights to mobile.

- [ ] **Analytics** (`apps/mobile/app/(tabs)/analytics.tsx`): spending breakdowns, trends, forecasts, anomalies, and AI insight explanations/confidence.
- [ ] Add any missing mobile API hooks in `apps/mobile/src/lib/api/hooks` for `apps/api/src/modules/analytics`.

**Checkpoint:** Mobile analytics displays live trends, forecasts, anomalies, and AI recommendations.

---

## Stage 5 — Profile, Auth Extras & Secondary Features

**Goal:** Cover account management and remaining web features without cluttering the tab bar.

- [ ] **Profile & Settings** (`apps/mobile/app/(tabs)/profile.tsx`): account info, theme preference, currency/settings, sign out.
- [ ] **Auth parity:** forgot password, reset password, and email verification flows (matching `apps/web/src/app/(auth)`).
- [ ] **Secondary sub-screens:** recurring expenses, notifications/alerts center, and report export (CSV/PDF via native share).

**Checkpoint:** All core and secondary SpendWise workflows are accessible on mobile.

---

## Stage 6 — Polish, Resilience & Release Prep

**Goal:** Make the app reliable on real devices.

- [ ] Audit loading (`Skeleton.tsx`), empty (`EmptyState.tsx`), error, and offline/retry states across all screens.
- [ ] Add optional mobile-native enhancements (e.g., receipt camera scanning, push notifications) if desired.
- [ ] Run end-to-end verification on iOS/Android simulators and physical devices, then configure EAS build profiles.

**Checkpoint:** Mobile app is verified on devices and ready for preview/release builds.
