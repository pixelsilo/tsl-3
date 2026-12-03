# prototype/

## Purpose

These are throwaway HTML spikes for TSL3. They exist to agree the design with Luke and Tidywork, using The Oaks (Charles Church) as the example site. Nothing here ships. Keeping any of it for the real build has to go back through the design-doc gate in the root AGENTS.md.

## Ownership

- `site.template.html`: the public site. It covers:
  - the plot list and site plan with pan and zoom
  - quick look and the plot page (`#/plot/N`)
  - the shortlist and compare view (`#/shortlist`), and the floorplan compare
  - the native street view (`#/street`, `#/street/N`)
  - the email-me flow and its return link (`#/s/<token>`)
  - consent, analytics, kiosk mode, and the privacy and cookie pages (`#/privacy`, `#/cookies`)
- `admin.template.html`: the admin, with four tabs:
  - Plots: inline and bulk edits, change log
  - Shortlist emails: submissions, CSV exports, person panel, export or delete a person's data
  - Insights
  - Settings: the developer's privacy details, retention, analytics on or off
- `store.js`: the demo store shared by both pages. It holds the localStorage keys, `LEGAL_DEFAULTS`, `seedDemo()` and `applyRetention()`. It stands in for Supabase.
- `build.py`: builds both pages into the brainstorm preview folder.
- `oaks.json`: plot data exported from The Oaks' Webflow CMS. Fields include `no`, `status`, `price`, `x`/`y` (percent on the site plan), `street` (3D Vista panorama label), `thumb`, `floorplan` and `tour`.
- `logo.svg`: The Oaks logo, inlined at `__LOGO__`.
- `tour/`: see the Child DOX Index.

## Local Contracts

- **Placeholders:**
  - `__DATA__`: the site gets the full Oaks data plus `blocks` and `street`. The admin gets `{plots}` only.
  - `__LOGO__`: the site only.
  - `__STORE__`: both pages get the contents of `store.js`.
- **Output:** `python build.py <version>` writes `oaks-demo-v<N>.html` and `site.html`, plus `oaks-admin-v<N>.html` and `admin.html`, to `.superpowers/brainstorm/758-1796318894/content/`. Bump `<N>` on every build so browsers can't show a cached copy.
- **Shared storage:** the site and admin are on one origin, so they share localStorage. Changing a key name breaks the other page, the cookie policy table and the seed.
  - Shared between the pages: `tsl3_subs`, `tsl3_events`, `tsl3_settings`, `tsl3_seeded`.
  - Site only: `tsl3_consent`, `tsl3_vid`, `tsl3b_sl`, `tsl3b_fav`, `tsl3_kiosk`.
  - Session storage: `tsl3_ref`, `tsl3_ks`.
- **Per-site config:** lives in the `SITE` object in `site.template.html`: statuses, `plan` zoom, `streetTourUrl`, `streetNative`, `screensaverAfterSec`, and the kiosk settings.
- **Analytics:**
  - `track()` does nothing unless `analyticsOn()` is true: on a kiosk device, or with versioned consent.
  - Email-link returns are logged against the submission regardless, which the privacy notice discloses.
  - Homes viewed after a return are logged only with consent.
- **Kiosk mode:**
  - Turned on per device with `?kiosk=<SITE.kiosk.key>`, which stores `tsl3_kiosk`. `?kiosk=off` turns it off. Any other value does nothing.
  - A kiosk visit (`tsl3_ks` in session storage) starts at the first tap. It ends with a `kiosk_end` event whose `how` is `staff`, `idle` (after `SITE.kiosk.idleResetMin`), `visitor` ("I'm new here") or `emailed`.
  - Every event during the visit carries `ks`. A submission made on the kiosk stores `ks`, so the admin joins the screen visit to the email and to the return visits from home.
- **Street view:** `DATA.street` comes from `tour/import_tour.py`'s `street.json`. Tiles are flat files named `st_<pano>_<face>_<level>_<row>_<col>.jpg`.
- **Map:** `makePanZoom()` keeps Z (on screen) and T (target). Drags may go past the edges, then drift back after `SITE.plan.recentreAfterSec`. At fit zoom there's a magnet (`STICK`/`PULL`) and a release snap.

## Work Guidance

- Keep demos labelled as demos (demo bar, "demo, nothing was sent" notes, "Draft for review" on the policies).
- Prefer editing templates with small, anchored Python find-and-replace patches that assert each anchor appears exactly once.
- `.pp-media > :not(.hint)` fills its parent. Anything absolutely positioned inside it needs a more specific rule.
- `.press:active` sets `transform`. Never put `.press` on elements positioned with `transform` (map pins, street hotspots).

## Verification

- Run `python build.py <N>`, then open `http://localhost:62815/files/site.html?key=…&v=<N>` and `/files/admin.html` in the browser pane. Check the browser console for errors, and test the changed flow by hand.
- Before handing over, clear `tsl3*` localStorage keys used in testing, so Luke starts from the seeded demo state.

## Child DOX Index

- `tour/AGENTS.md`: the 3D Vista tour importer.
