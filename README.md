# City Fashion — Storefront, In-Store Streak Card & Counter Validation App

A mobile-first Progressive Web App (PWA) and counter-management system built for **City Fashion**, an offline menswear and tailoring store. It combines a public store landing page and editable clothing catalog with a digital 10-visit punch-in streak card system validated at the billing counter.

---

## 1. Purpose & Problem Solved

Walk-in retail customers often lose paper loyalty cards or forget them at home. City Fashion replaces paper punch cards with a lightweight smartphone-friendly web app:

- **For Customers:** Browse the store's in-stock categories before visiting, sign up with email + mobile number, pick a 10-visit streak card, generate a 6-character check-in code at checkout, view completed cards in history, and manage their profile/password.
- **For Store Staff (Admins):** Validate customer check-in codes in seconds at the billing counter, view real-time customer stats and pending codes, message customers directly on WhatsApp, browse paginated validation history, and reset forgotten customer passwords in person (no email-reset infrastructure needed).

### Non-Negotiable Business Rules
1. **Two Strict Roles (`"user"` and `"admin"`):**
   - Public `/signup` always creates `"user"` accounts (with `name`, `email`, `phoneNumber`, `password`).
   - `"admin"` accounts are seeded only via `prisma/seed.ts` (`npm run db:seed`).
2. **Two 10-Visit Streak Card Plans:**
   - **10-Visit Classic Card (`bonusCount: 0`):** 10 empty checkboxes; unlocks **5% off on the 5th visit** and **10% off on the 10th visit**.
   - **10-Visit Express Card (`bonusCount: 2`):** 10 checkboxes with **2 bonus stamps prefilled** (only 8 counter-validated visits needed); unlocks **10% off on the 10th visit**.
3. **One Active Card at a Time + Persistent History:**
   - A customer can have at most **one `ACTIVE` `StreakCard`** at a time.
   - Once `bonusCount + validatedCheckIns >= 10`, `StreakCard.status` flips atomically to `COMPLETED` (`completedAt` set).
   - Completed cards move to **Streak Card History**, and the customer can immediately start a new 10-visit card (either Classic or Express).
4. **Unambiguous 6-Character Check-In Codes:**
   - Generated with `crypto.randomBytes` from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (excludes `0`, `O`, `1`, `I` to prevent misreading phone screens at the counter).
   - Stored as the `@id` primary key on `CheckIn` for direct B-tree lookups.
   - **One `PENDING` code at a time:** Generating again while a `PENDING` code exists returns the existing code rather than creating duplicates.
   - **Atomic validation:** `validateCodeAction` uses `updateMany({ where: { code, status: "PENDING" } })` inside `prisma.$transaction` so double-submits can never double-stamp a card.
5. **No Daily Expiry / No Background Polling:**
   - Punch-in model: skipping days never resets progress, and there are no `setInterval` pollers so Neon PostgreSQL compute can scale to zero when idle.

---

## 2. Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, Cache Components, Server Actions, `src/proxy.ts`)
- **Language:** TypeScript (`strict`)
- **UI & Styling:** Tailwind CSS v4, `shadcn/ui` (Base UI primitives), `lucide-react`, `sonner` toasts
- **Fonts:** `Plus Jakarta Sans` (UI sans), `Instrument Serif` (editorial display headings), `JetBrains Mono` (6-char check-in codes & tabular numerals)
- **State & Caching:** Zustand (`zustand`) for client-side UI state and instant tab-switching cache
- **Validation:** Zod (`zod`)
- **Database & ORM:** Neon PostgreSQL + Prisma `7.10.1` (`@prisma/adapter-pg` + `pg`)
- **Authentication:** Better Auth (`better-auth`) with `emailAndPassword` (`minPasswordLength: 6`), `additionalFields.phoneNumber`, `admin` plugin, and `nextCookies` plugin
- **PWA:** Native Next.js `src/app/manifest.ts` + `public/sw.js` + `src/components/pwa-register.tsx` (`beforeinstallprompt` install banner & iOS Safari tip)

---

## 3. Architecture & Data Flow

### Authentication & Authorization Boundaries
1. **Optimistic Edge Redirects (`src/proxy.ts`):** Checks for the Better Auth session cookie (`better-auth.session_token` / `__Secure-better-auth.session_token`) on `/tracker/:path*`, `/profile/:path*`, and `/admin/:path*`, redirecting unauthenticated requests to `/login`.
2. **Layout Guards (`src/lib/session.ts`):**
   - `src/app/(customer)/layout.tsx` calls `requireCustomerSession()` (redirects guests to `/login`, admins to `/admin/validate`).
   - `src/app/admin/layout.tsx` calls `requireAdminSession()` (redirects guests to `/login`, non-admins to `/`).
3. **Server Action Enforcement:** Every Server Action in `src/actions/tracker.actions.ts` and `src/actions/admin.actions.ts` re-verifies `getSession()` and `session.user.role` on the server and validates inputs with Zod.

### Instant Tab Navigation (Zustand Caching)
To avoid blocking server roundtrips and loading flashes when switching tabs:
- **Admin (`src/stores/use-admin-store.ts`):**
  - Caches `customers`, `stats`, `hasLoadedCustomers`, `isCustomersStale` for `/admin/customers`, and `historyItems`, `historyHasMore`, `historyNextCursor`, `hasLoadedHistory`, `isHistoryStale` for `/admin/history`.
  - `/admin/validate`, `/admin/customers`, and `/admin/history` have no blocking page-level DB queries, so switching between all 3 admin tabs renders instantaneously.
  - Calling `addValidation` (when a code is stamped on `/admin/validate`) sets `isCustomersStale = true` and `isHistoryStale = true` so the next visit to Customers or History refreshes cleanly in the background.
- **Customer (`src/stores/use-tracker-store.ts`):**
  - Caches `activeCard`, `completedCards`, `hasLoaded` for `/tracker` and `profile`, `hasLoadedProfile` for `/profile`.
  - Switching between `/tracker` and `/profile` renders instantaneously from Zustand; mutations (`selectPlanAction`, `generateCheckInCodeAction`) and **Refresh Status** update the store directly.
  - Signing out calls `useTrackerStore.getState().reset()` so no user data persists across sessions on shared devices.

### Database & Neon Connection Architecture
- **Migrations (`prisma.config.ts`):** Uses `DATABASE_URL_UNPOOLED` (direct Neon connection) for `prisma migrate`.
- **Runtime (`src/lib/prisma.ts`):** Uses a `globalThis` singleton `pg.Pool` + `PrismaPg` adapter connected to pooled `DATABASE_URL`. Normalizes `sslmode` (`prefer`/`require`/`verify-ca`) to `verify-full` so `pg` emits zero SSL deprecation warnings.
- **Models (`prisma/schema.prisma`):**
  - Better Auth models: `User` (includes `role`, `phoneNumber`, `banned`, `banReason`, `banExpires`), `Session`, `Account`, `Verification`.
  - Domain models: `StreakCard` (`id`, `userId`, `targetCount`, `bonusCount`, `status`, `createdAt`, `completedAt`) and `CheckIn` (`code @id`, `userId`, `cardId`, `status`, `createdAt`, `validatedAt`, indexed on `[cardId, status]`, `[userId, status]`, `[status, validatedAt(sort: Desc)]`).

---

## 4. Routes & Key Features

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Full storefront landing page: Hero, About, In-Store Categories (`src/data/catalog.json`), Two Streak Cards showcase (prompts Login/Signup for guests), Location/Hours/Phone/WhatsApp, Footer. |
| `/login` | Public | Email + password login with role-based redirect (`user` -> `/`, `admin` -> `/admin/validate`). |
| `/signup` | Public | Customer registration (`name`, `email`, normalized 10-digit `phoneNumber`, `password`). |
| `/tracker` | Customer | Plan selector (Classic vs Express) or 10-slot punch grid, 6-char counter code generator, and Completed Streak Card History. |
| `/profile` | Customer | Displays name, email, phone, member-since date, and Change Password form (`currentPassword`, `newPassword`, `confirmNewPassword`). |
| `/admin/validate` | Admin | High-speed 6-char counter code validator (auto-uppercases, Enter submits, refocuses input) + in-memory session log. |
| `/admin/customers` | Admin | 4 operational stat cards (Customers, Active Streaks, Completed, Pending Codes), search + plan filter, 2-row responsive customer cards, Detail Sheet with **Message on WhatsApp** (`https://wa.me/91<10-digits>`) and customer password reset. |
| `/admin/history` | Admin | Paginated (20 per page + Load More) chronological log of all `VALIDATED` check-ins with date filters (`All Time`, `Today`, `Last 7 Days`) and search. |
| `/manifest.webmanifest` | Public | PWA manifest (`display: "standalone"`, `192x192` & `512x512` icons). |

### Theme & PWA
- **Light / Dark Mode:** Warm linen/terracotta light mode and warm charcoal/amber dark mode (`src/app/globals.css`), pre-paint init script in `src/app/layout.tsx` (`cf_theme` in `localStorage`), and `<ThemeToggle />` in public, auth, customer, and admin headers.
- **PWA Installability:** `public/sw.js` caches static `/icons/` and `/images/` only (never `/api/` or `/_next/`). `PwaRegister` listens for `beforeinstallprompt` to show an in-app **Install City Fashion** banner on supported browsers (requires HTTPS or `localhost` on Android Chrome).

---

## 5. Folder Structure

```text
.
├── neon.ts                            # Neon project config
├── prisma.config.ts                   # Prisma 7 CLI config (uses DATABASE_URL_UNPOOLED)
├── prisma/
│   ├── schema.prisma                  # Better Auth + StreakCard + CheckIn models
│   ├── seed.ts                        # Idempotent admin seeder (ADMIN_1_*, ADMIN_2_*)
│   └── migrations/
├── public/
│   ├── icons/                         # PWA PNG icons (180, 192, 512)
│   ├── images/                        # boutique-hero.png, boutique-collection.png
│   └── sw.js                          # Static-asset service worker
└── src/
    ├── actions/
    │   ├── admin.actions.ts           # validateCodeAction, getAdminCustomersAction, getValidationHistoryAction, adminResetPasswordAction, changeAdminOwnPasswordAction
    │   └── tracker.actions.ts         # selectPlanAction, generateCheckInCodeAction, getCustomerTrackerAction, getCustomerProfileAction, changeCustomerPasswordAction
    ├── app/
    │   ├── page.tsx                   # Public store homepage
    │   ├── layout.tsx                 # Root layout, fonts, Toaster, PwaRegister, theme init
    │   ├── globals.css                # Tailwind v4 + light/dark CSS variables
    │   ├── manifest.ts                # PWA manifest
    │   ├── (auth)/                    # /login, /signup + top-right ThemeToggle layout
    │   ├── (customer)/                # /tracker, /profile + CustomerHeader & session guard
    │   ├── admin/                     # /admin/validate, /admin/customers, /admin/history + AdminNav & guard
    │   └── api/auth/[...all]/route.ts # Better Auth handler
    ├── components/
    │   ├── admin/                     # AdminNav, CodeValidator, CustomerList, CustomerDetailSheet, ValidationHistory
    │   ├── auth/                      # LoginForm, SignupForm
    │   ├── customer/                  # PublicHeader, CustomerHeader, StoreCatalog, StreakShowcase, PlanSelector, StreakTracker, TrackerView, ProfileView
    │   ├── ui/                        # shadcn/ui primitives
    │   ├── pwa-register.tsx           # Service worker registration + install banner
    │   └── theme-toggle.tsx           # Light/dark toggle button
    ├── config/
    │   └── shop.ts                    # Store name, address, hours, phone, email, 10-visit plan definitions
    ├── data/
    │   └── catalog.json               # Editable in-store clothing categories & item lists
    ├── lib/
    │   ├── auth.ts                    # Better Auth server instance
    │   ├── auth-client.ts             # Better Auth React client
    │   ├── code-generator.ts          # 6-char unambiguous code generator & normalizer
    │   ├── prisma.ts                  # PrismaClient + pg.Pool singleton
    │   └── session.ts                 # getSession, requireCustomerSession, requireAdminSession
    ├── stores/
    │   ├── use-admin-store.ts         # Zustand store for admin filters, customers cache & history cache
    │   └── use-tracker-store.ts       # Zustand store for customer tracker & profile cache
    └── proxy.ts                       # Cookie-based route protection for /tracker, /profile, /admin
```

---

## 6. Setup & Commands

### Environment Variables (`.env.local`)
See `.env.example` for all required keys:
- `DATABASE_URL` (Neon pooled connection string)
- `DATABASE_URL_UNPOOLED` (Neon direct connection string for migrations)
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`
- `ADMIN_1_NAME`, `ADMIN_1_EMAIL`, `ADMIN_1_PASSWORD` (and optional `ADMIN_2_*`)

### Common Commands
```bash
# Install dependencies
npm install

# Run Prisma migrations & generate client
npx prisma migrate dev
npx prisma generate

# Seed admin account(s) from .env.local
npm run db:seed

# Start development server
npm run dev

# Verify types, lint, and production build
npm run typecheck
npm run lint
npm run build
npm run start
```

### Editing Store Content
- **Shop name, hours, address, phone, WhatsApp, email, or streak reward copy:** edit `src/config/shop.ts`.
- **Clothing categories & available items on the homepage:** edit `src/data/catalog.json`.
