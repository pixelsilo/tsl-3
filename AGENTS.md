# DOX framework

- DOX is highly performant AGENTS.md hierarchy installed here
- Agent must follow DOX instructions across any edits

## Core Contract

- AGENTS.md files are binding work contracts for their subtrees
- Work products, source materials, instructions, records, assets, and durable docs must stay understandable from the nearest applicable AGENTS.md plus every parent AGENTS.md above it

## Read Before Editing

1. Read the root AGENTS.md
2. Identify every file or folder you expect to touch
3. Walk from the repository root to each target path
4. Read every AGENTS.md found along each route
5. If a parent AGENTS.md lists a child AGENTS.md whose scope contains the path, read that child and continue from there
6. Use the nearest AGENTS.md as the local contract and parent docs for repo-wide rules
7. If docs conflict, the closer doc controls local work details, but no child doc may weaken DOX

Do not rely on memory. Re-read the applicable DOX chain in the current session before editing.

## Update After Editing

Every meaningful change requires a DOX pass before the task is done.

Update the closest owning AGENTS.md when a change affects:

- purpose, scope, ownership, or responsibilities
- durable structure, contracts, workflows, or operating rules
- required inputs, outputs, permissions, constraints, side effects, or artifacts
- user preferences about behavior, communication, process, organization, or quality
- AGENTS.md creation, deletion, move, rename, or index contents

Update parent docs when parent-level structure, ownership, workflow, or child index changes. Update child docs when parent changes alter local rules. Remove stale or contradictory text immediately. Small edits that do not change behavior or contracts may leave docs unchanged, but the DOX pass still must happen.

## Hierarchy

- Root AGENTS.md is the DOX rail: project-wide instructions, global preferences, durable workflow rules, and the top-level Child DOX Index
- Child AGENTS.md files own domain-specific instructions and their own Child DOX Index
- Each parent explains what its direct children cover and what stays owned by the parent
- The closer a doc is to the work, the more specific and practical it must be

## Child Doc Shape

- Create a child AGENTS.md when a folder becomes a durable boundary with its own purpose, rules, responsibilities, workflow, materials, or quality standards
- Work Guidance must reflect the current standards of the project or user instructions; if there are no specific standards or instructions yet, leave it empty
- Verification must reflect an existing check; if no verification framework exists yet, leave it empty and update it when one exists

Default section order:
- Purpose
- Ownership
- Local Contracts
- Work Guidance
- Verification
- Child DOX Index

## Style

- Keep docs concise, current, and operational
- Document stable contracts, not diary entries
- Put broad rules in parent docs and concrete details in child docs
- Prefer direct bullets with explicit names
- Do not duplicate rules across many files unless each scope needs a local version
- Delete stale notes instead of explaining history
- Trim obvious statements, repeated rules, misplaced detail, and warnings for risks that no longer exist

## Closeout

1. Re-check changed paths against the DOX chain
2. Update nearest owning docs and any affected parents or children
3. Refresh every affected Child DOX Index
4. Remove stale or contradictory text
5. Run existing verification when relevant
6. Report any docs intentionally left unchanged and why

## Project

Tidy Space Lite (TSL): interactive property microsites for housing developments (site plan, plot list, plot pages, street tour, shortlist, admin), built for Tidywork.

- **TSL2, live today:** Webflow sites. The `.js` / `.css` files in the repository root are custom code loaded into those Webflow pages. Each file is a self-contained IIFE keyed to Webflow classes and attributes.
  - `core.js`: 3D Vista `relopen` messages and price formatting.
  - `map.js`, `panzoom-map.js`, `panzoom-map-saxon-wharf.js`: site plans.
  - `favourite.js`, `compare.js`: shortlist and compare.
  - `update-form-3.js`, `admin-status.js`: the plot update form.
  - `screensaver.js`, `navbar.js`, `qr-code.js`, `styles.css`.
- **TSL3, being designed:** a move to Next.js on Vercel, with Supabase for data and Resend for email. Each development gets its own repo, Vercel project, Supabase project and subdomain, and a versioned shared core package is pinned per site. `prototype/` holds the throwaway HTML spikes used to agree the design.
- **Process gate:** no TSL3 product code or scaffolding until the design doc is approved. The design doc goes at `docs/superpowers/specs/2026-12-03-tsl3-design.md` (not written yet).
- **Brainstorm preview:** `.superpowers/` is gitignored. Its `brainstorm/<session>/content/` folder is served by the brainstorm companion server at `/files/<name>`, flat file names only. Built demos and imported street tiles go there.

## User Preferences

- **Ownership:** every account (Vercel, Supabase, Resend, domains) is Tidywork's. They hold billing and own the data, and Luke sets accounts up for them.
- **Plot numbers:** the plot number is the primary identifier everywhere. The house type is secondary.
- **Design:** touch-first, but no jumbo buttons and no generic drop-downs. Each site should feel custom to its brand, using CSS variables for fonts, colours and rounding.
- **Map interactions:** should feel smooth (easing, light inertia, a gentle magnetic recentre). The map tools sit on the left so the quick look never covers them.
- **Hearts:** one heart icon (`.hi`), outline when not saved and filled when saved. Never typed ♥ or ♡ characters.
- **Privacy:**
  - Marketing opt-ins are unticked by default and keep the exact wording each person agreed to.
  - Analytics is first-party and runs only with consent. The sales-office kiosk is the developer's own device.
  - Policies are the app's own, linking to the developer's privacy notice rather than copying it.
- **Demo data:** demo data uses `@example.com` addresses only. Never put real personal data in the repo.

## Child DOX Index

- `prototype/AGENTS.md`: the TSL3 HTML spikes (public site, admin, shared demo store, build script, Oaks data) and how to build and preview them.
  - `prototype/tour/AGENTS.md`: the importer that rebuilds a published 3D Vista street tour for the native street viewer.
