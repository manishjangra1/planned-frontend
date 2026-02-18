# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # Start development server (port 3000)
npm run build            # Production build (ESLint ignored during builds)
npm run lint             # Run ESLint (warnings only, strict disabled)

# E2E Testing (Playwright) — tests live in tests/ directory
npm run test:e2e         # Run all E2E tests
npm run test:e2e:headed  # Show browser window
npm run test:e2e:ui      # Interactive test UI
npm run test:e2e:debug   # Debug mode
npm run test:auth        # Auth tests only (auth.spec.ts)
npm run test:visual      # Visual regression tests (visual.spec.ts)
npm run test:e2e:basic   # Basic E2E tests (e2e.spec.ts)
npm run test:e2e:chrome  # Chromium only
npm run test:e2e:firefox # Firefox only
npm run test:e2e:safari  # WebKit/Safari only
npm run test:e2e:mobile  # Mobile Chrome
npm run test:report      # Show HTML test report
npm run test:ci          # CI-friendly run with reporters
npm run test:record      # Record interactions to generate test code
npm run test:install     # First-time: install Playwright + browsers
npm run test:install:deps # First-time: install system deps (Linux/macOS)
```

Run a single test file: `npx playwright test tests/auth.spec.ts`
Run a specific test by name: `npx playwright test -g "test name"`
Debug a specific test: `npm run test:e2e:debug -- --grep "test name"`

Test files: `tests/e2e.spec.ts` (functionality), `tests/auth.spec.ts` (auth flows), `tests/visual.spec.ts` (visual regression), `tests/global-setup.ts` (setup). Screenshots saved to `test-results/screenshots/`.

Test env vars in `.env.local`: `BASE_URL`, `TEST_EMAIL`, `TEST_PASSWORD`.

See `README_TESTING.md` for the comprehensive Playwright testing guide.

## Architecture Overview

**Next.js 15 App Router** (React 19) memorial/legacy management platform. Users create digital memorials, obituaries, slideshows, timelines, and galleries.

### Key Technologies
- **Framework**: Next.js 15.3.2 with App Router (almost all components are `'use client'`)
- **State**: Redux Toolkit + Redux-Persist (global) + Zustand (editor-scoped stores)
- **Styling**: Tailwind CSS v4 + MUI v7 + styled-components + Framer Motion
- **Forms**: React Hook Form + Zod validation
- **API**: Axios with 30-second timeout, interceptor for auth token injection
- **Rich Text**: TipTap editor (obituary content editing)
- **Drag & Drop**: @dnd-kit (sortable lists) + @hello-pangea/dnd
- **Media**: react-media-recorder (audio/video), react-webcam (camera)
- **PWA**: Service Worker with Background Fetch API for resumable uploads
- **PDF Generation**: html2canvas + jsPDF + html2pdf.js (obituary/booklet export)

### Directory Structure

```
app/
├── (auth)/                 # Login, signup, password reset
├── (dashboard)/            # Protected routes (requires auth; some require active plan)
│   ├── (admin)/            # Admin panel (user/content/plan management)
│   └── (trustee)/          # Trustee-specific views
├── (previews)/             # Memorial preview routes (private + public)
├── (public-pages)/         # Marketing pages (about, pricing, FAQ)
├── components/
│   ├── shared/             # Reusable: audio recorder, video, camera, etc.
│   ├── ui/                 # Base UI: Button, Card, InputWithLabel
│   └── [feature]/          # Feature-specific (obituary/, gallery/, slideshow/)
├── store/                  # Redux store, reducers, typed hooks
├── stores/                 # Zustand stores (obituary editors)
├── services/               # AppServices.ts, apiConfig.ts, interceptor.ts
├── hooks/                  # useMediaManagement, usePageAccess, etc.
├── helper/                 # Sidebar config, utilities
└── middleware.ts           # Route protection (~560 lines)
tests/                      # Playwright E2E tests
```

### State Management

```typescript
// Two reducers: lifeReducer (persisted) and lifeStateReducer (transient)
RootState {
  lifeReducer: { userinfo, role, userPlan }   // persisted to localStorage
  lifeStateReducer: { ... }                    // not persisted
}

// Usage — always use typed hooks from app/store/hooks.ts
const userInfo = useAppSelector(selectUserInfo);
const dispatch = useAppDispatch();
dispatch(setUserInfo(data));
```

### Zustand Editor Stores

Obituary editors use **Zustand** (not Redux) for component-scoped state, in `app/stores/obituary/`:

- `trifoldStore.ts` — Trifold editor state (template, formatting, field order, image frames, UI panels)
- `bookletStore.ts` — Booklet editor state (elements, pages, templates, save status)

Both use a **context-provider pattern** — each editor instance gets its own store:

```typescript
// Wrap editor in provider
<TrifoldEditorProvider>
  <TrifoldEditor />
</TrifoldEditorProvider>

// Consume with selector
const trifoldData = useTrifoldEditor(state => state.trifoldData);
const updateField = useTrifoldEditor(state => state.updateTrifoldField);
```

Key methods: `hydrateFromApi(data)` (load from API), `buildSavePayload()` (construct save data), `updateTrifoldField(path, value)` (dot-notation deep updates).

### Obituary Editor Shell

`app/components/obituary/editor/` provides a unified editor framework for all obituary types:

- `editorConfig.ts` — Config per editor type (trifold/booklet/video/voice) with accent colors and toolbar positions
- `ObituaryEditorShell.tsx` — Layout wrapper managing header + toolbar + canvas
- `EditorHeaderBar.tsx` — Save/preview buttons, undo/redo, fullscreen
- `UnifiedToolbar.tsx` — Toolbar supporting left and top positions

Editor types are color-coded: trifold=amber, booklet=blue, video=indigo, voice=purple.

### API Layer

All API calls go through `AppServices` class (`app/services/AppServices.ts`, ~46KB, 70+ methods). Endpoints defined in `apiConfig.ts`.

The Axios interceptor (`interceptor.ts`):
- Injects JWT from cookies as `Bearer` token
- 30-second request timeout
- Tracks upload progress for FormData requests
- On 401: clears cookies (`token`, `role`, `expiryTime`), localStorage, and Redux persist store
- 401 redirects use an allowlist of safe paths to prevent open redirects
- Public/login endpoints are exempt from 401 redirect logic

### Route Protection

Dual-layer protection:

**Server-side** (`middleware.ts` at project root, not `app/`):
- Validates JWT from cookies
- Checks active subscription plan for premium routes
- Enforces role-based access (user/trustee/admin)
- Three in-memory caches: plan status (30 min TTL), token refresh (2 min), trusted contact access (10 min), max 500 entries each
- Auto-refreshes tokens 30 minutes before expiry

**Client-side hooks:**
- `usePageAccess()` — check if user can access current page
- `useFeatureAccess()` — check specific feature availability
- `usePackageFeatures()` — check if feature is in user's plan via `canUse(feature)`

**User Roles:** `legacy_creator` (full access), `trusted_contact` (limited), `financial_advisor` (vault access), `admin` / `sub_admin`
**Plan-Required Routes:** `/gallery`, `/slideshow`, `/timeline`, `/obituary/*`
**Always-Accessible:** `/dashboard`, `/plans`, `/profile-settings`, `/trusted-contacts`, `/vault`

### Styling System

**Tailwind v4** uses inline `@theme` in `globals.css` (no separate `tailwind.config.ts`). PostCSS config only loads `@tailwindcss/postcss`.

Custom CSS variables in `:root` define the design system:
- **Color palette**: Warm/pastel tones (coral, peach, sage, lavender, cream, blush, rose, mint)
- **Shadows**: Soft, warm shadows (not harsh defaults)
- **Gradients**: Sunset, sky, nature, warm presets
- **Custom fonts** (as CSS variables): `--font-playfair-display`, `--font-playpen-sans`, `--font-cormorant-garamond`, plus Geist Sans/Mono

The design aesthetic is warm and approachable (memorial/legacy audience), not corporate.

### Root Layout Provider Stack

`app/layout.tsx` wraps the app with:
1. **StoreProvider** (Redux context)
2. **Sonner** toast notifications (richColors, top-center)
3. **ServiceWorkerRegister** (PWA support)
4. **Suspense** with MainLoading fallback

`suppressHydrationWarning` is set on `<body>`.

## Important Files

- `middleware.ts` — Auth and route protection (~560 lines, wide impact)
- `app/services/AppServices.ts` — All API endpoints (~46KB, 70+ methods)
- `app/store/store.ts` — Redux config (persist whitelist: only `lifeReducer`)
- `app/stores/obituary/trifoldStore.ts` — Zustand store for trifold editor
- `app/stores/obituary/bookletStore.ts` — Zustand store for booklet editor
- `app/components/obituary/editor/editorConfig.ts` — Editor type configuration
- `app/hooks/useMediaManagement.ts` — File upload/download with plan-based limits
- `app/components/obituary/BookletObituary.tsx` — Booklet obituary (~69KB, largest component)
- `app/components/slideshow/SlideViewer.tsx` — Slideshow viewer (~39KB)
- `app/globals.css` — Tailwind v4 theme, CSS variables, custom animations (shimmer, float, glow, fadeIn, slideUp)
- `next.config.ts` — Remote image whitelist (17 hostname patterns — must add new domains here)

## Deployment

**Docker** (`docker-compose.yml`): 3 services — `app` (Next.js, port 3000, 4GB memory limit), `nginx` (reverse proxy, ports 80/443, 500MB upload limit, rate limiting at 10 req/s), `redis` (optional caching, port 6379).

**Vercel** (`vercel.json`): API function timeout 300s (5 min), region `iad1` (US East), CORS headers on `/api/*`.

**Nginx**: 300s timeouts for large uploads, proxy buffering disabled for uploads, health check at `/health`.

## Environment Variables

- `NEXT_PUBLIC_API_URL` — Backend API base URL (e.g., `http://localhost:8080/api/v1`)
- `NEXT_PUBLIC_BASE_URL` — Frontend base URL
- `NEXT_PUBLIC_DOMAIN` — Domain for cookies
- `NEXT_PUBLIC_MEDIA_HOSTNAME` / `NEXT_PUBLIC_MEDIA_PORT` — Media server for images
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe payments

See `.env.example` and `.env.production.example` for templates.

## Important Caveats

- **TypeScript strict mode is off.** `forceConsistentCasingInFileNames` is also off. Target is ES2017.
- **Path alias:** `@/*` maps to project root (single alias).
- **ESLint is lenient:** Warnings only. `ignoreDuringBuilds: true`. `console.log/info/debug` warn but `console.warn/error` are allowed. `no-explicit-any`, `no-unsafe-assignment`, `no-unsafe-function-type` are all disabled.
- **Most components are `'use client'`** — very few server components.
- **Multiple UI libraries coexist:** Tailwind, MUI, Ant Design (`antd`), PrimeReact, styled-components. Match the library already used in the component you're editing.
- **Remote images require whitelisting** in `next.config.ts` `images.remotePatterns` (17 patterns currently).
- **Large files are central:** `AppServices.ts` (~46KB), `middleware.ts` (~560 lines), `BookletObituary.tsx` (~69KB) — changes have wide impact.
- **Playwright tests** require `NEXT_PUBLIC_BASE_URL`. Dev server auto-starts. Timeouts: 30s per test, 15s per action, 10s assertions. Tests run on 7 browser configs including mobile.
- **Redux-Persist:** Only `lifeReducer` is persisted. `lifeStateReducer` is transient. Serializable check ignores persist actions.
