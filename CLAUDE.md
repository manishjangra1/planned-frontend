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
npm run test:e2e:safari  # WebKit only
npm run test:e2e:mobile  # Mobile Chrome (Pixel 5)
npm run test:report      # Show HTML test report
npm run test:ci          # CI mode (GitHub reporter)
npm run test:install     # Install Playwright browsers
```

Run a single test file: `npx playwright test tests/auth.spec.ts`
Run a specific test by name: `npx playwright test -g "test name"`

## Architecture Overview

This is a **Next.js 15 App Router** application (React 19) for a memorial/legacy management platform called "My Life My Story". Users can create digital memorials, manage profiles as trustees, publish obituaries, and create multimedia tributes.

### Key Technologies
- **Framework**: Next.js 15.3.2 with App Router (server/client components)
- **State**: Redux Toolkit with Redux-Persist (persists `lifeReducer` to localStorage)
- **Styling**: Tailwind CSS v4 + MUI v7 + styled-components + Framer Motion
- **Forms**: React Hook Form + Zod validation
- **API**: Axios with interceptor for auth token injection
- **Rich Text**: TipTap editor (obituary content editing)
- **Drag & Drop**: @dnd-kit (sortable lists) + @hello-pangea/dnd
- **Media**: react-media-recorder (audio/video), react-webcam (camera)

### Directory Structure

```
app/
├── (auth)/                 # Login, signup, password reset
├── (dashboard)/            # Protected routes (dashboard, gallery, slideshow, obituary, etc.)
│   ├── (admin)/            # Admin panel (user/content/plan management)
│   └── (trustee)/          # Trustee-specific views
├── (previews)/             # Memorial preview routes (private + public)
├── (public-pages)/         # Marketing pages (about, pricing, FAQ)
├── components/
│   ├── shared/             # Reusable: audio recorder, video, camera, etc.
│   ├── ui/                 # Base UI: Button, Card, InputWithLabel
│   └── [feature]/          # Feature-specific components (obituary/, gallery/, slideshow/)
├── store/
│   ├── store.ts            # Redux store config
│   ├── reducers/life.reducer.ts  # User info, role, plan state
│   └── hooks.ts            # useAppDispatch, useAppSelector
├── services/
│   ├── AppServices.ts      # Centralized API service class (all endpoints, ~42KB)
│   ├── apiConfig.ts        # API endpoint definitions
│   └── interceptor.ts      # Axios auth interceptor, 401 handling
├── hooks/                  # Custom hooks (useMediaManagement, usePageAccess, etc.)
├── helper/                 # Helper utilities (sidebar config, etc.)
└── middleware.ts           # Route protection, plan/role-based access (~770 lines)
tests/
├── global-setup.ts         # Playwright global setup
├── auth.spec.ts            # Authentication tests
├── e2e.spec.ts             # General E2E tests
├── performance.spec.ts     # Performance tests
└── visual.spec.ts          # Visual regression tests
```

### State Management Pattern

```typescript
// Store structure
RootState {
  lifeReducer: { userinfo, role, userPlan }
}

// Usage
const userInfo = useAppSelector(selectUserInfo);
const dispatch = useAppDispatch();
dispatch(setUserInfo(data));
```

### API Pattern

All API calls go through `AppServices` class in `app/services/AppServices.ts`. Endpoints are defined in `apiConfig.ts`. The interceptor automatically injects auth token from cookies and handles 401 by clearing auth state and redirecting to login.

```typescript
const response = await AppService.getUserProfile();
```

### Route Protection

`middleware.ts` handles route-level protection:
- Validates auth token
- Checks active subscription plan for premium routes
- Enforces role-based access (user/trustee/admin)
- Caches plan status for 5 minutes
- Auto-refreshes tokens 30 minutes before expiry

**User Roles:**
- `legacy_creator` - Full dashboard access, all features
- `trusted_contact` - Limited to `/legacy-creators`, `/update-password`
- `admin` / `sub_admin` - Admin panel and content management

**Plan-Required Routes:** `/gallery`, `/slideshow`, `/timeline`, `/obituary/*`
**Always-Accessible:** `/dashboard`, `/plans`, `/profile-settings`, `/trusted-contacts`, `/vault`

For component-level access, use hooks:
- `usePageAccess()` - check if user can access current page
- `useFeatureAccess()` - check specific feature availability
- `usePackageFeatures()` - check if specific feature is in user's plan

### Media Handling

Use `useMediaManagement` hook for file upload, validation, and preview. Supports audio/video recording via `react-media-recorder` and `react-webcam`. Plan-based storage limits enforced.

## Important Files

- `app/middleware.ts` - Auth and route protection logic (~770 lines, changes have wide impact)
- `app/services/AppServices.ts` - All API endpoints (~42KB, 70+ methods)
- `app/store/store.ts` - Redux configuration
- `app/hooks/useMediaManagement.ts` - File handling utilities
- `app/components/obituary/BookletObituary.tsx` - Booklet obituary (~69KB, largest component)
- `next.config.ts` - Remote image sources whitelist (must add new domains here)

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API base URL (e.g., `http://localhost:8070/api/v1`)
- `NEXT_PUBLIC_BASE_URL` - Frontend base URL
- `NEXT_PUBLIC_DOMAIN` - Domain for cookies
- `NEXT_PUBLIC_MEDIA_HOSTNAME` - Media server hostname
- `NEXT_PUBLIC_MEDIA_PORT` - Media server port
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - Google OAuth client ID
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe public key

See `.env.example` and `.env.production.example` for templates.

## Important Caveats

- **TypeScript strict mode is disabled.** `forceConsistentCasingInFileNames` is also off.
- **ESLint is lenient:** Warnings only, not errors. `ignoreDuringBuilds: true` in next.config.ts means builds succeed even with lint errors.
- **Path alias:** `@/*` maps to project root.
- **Most components are `'use client'`** — very few server components in use.
- **Multiple UI libraries coexist:** Tailwind, MUI, Ant Design (`antd`), PrimeReact, styled-components. Match the library already used in the component you're editing.
- **Remote images require whitelisting** in `next.config.ts` `images.remotePatterns`.
- **Large files are central:** `AppServices.ts`, `middleware.ts`, `BookletObituary.tsx` — changes to these have wide impact across the app.
- **Playwright E2E tests require `NEXT_PUBLIC_BASE_URL`** to be set. The dev server is auto-started by Playwright config.
