# Too Many Cats — Development roadmap

**Owner:** Zach Smith • **Working branch:** daily-sharing-and-cozy-polish • **Status:** in development

## Product objective

A delightful, replayable, skill-based cat merge game. Reward mastery, discovery, and expression without pressure, forced ads, paid advantages, punitive streaks, or gambling-like rewards. Keep the existing physics, cat art, toy mechanics and daily seeds consistent. Make each run enjoyable even when the box fills.

## Baseline

Daily seeded challenges, friend target links, seven-day practice archive, collection, six box palettes, score cards, local play journal and offline shell already exist on the draft branch. Main remains the public production version. Desktop/mobile browser validation is still pending.

## Delivery sequence

| Phase | Work | Acceptance criteria |
|---|---|---|
| 1 — Feel | Merge feedback, combo celebrations, danger and recovery cues, reduced-motion and sound support. | No physics changes; feedback triggers once per event; accessible static feedback; original engine tests pass. |
| 2 — Discovery | Achievements, permanent progression, secret cosmetic cat variants, collection shelf, cat profiles, lifetime milestones. | Deterministic and skill-based unlocks; no paid or random loot; reload retains progress; no duplicate awards; cosmetic variants do not change collision or daily seed. |
| 3 — End of run | Longest combo, merges, personal records, next milestone, accessible replay and share flows. | Finished runs bank once; abandoned/resumed runs cannot inflate completion; practice cannot earn current streaks; share links still work. |
| 4 — Weekly challenge | One rotating UTC weekly event, fixed seed and rules, local best, explicit countdown and practice separation. | Same challenge for all time zones; no changes to existing daily schedule; historical results preserved; test date boundaries. |
| 5 — Connected competition | Supabase schema and client auth, public pseudonyms, opt-in verified leaderboard, server-side replay validation/rate limits, abuse moderation and deletion. | No privileged key shipped; no personal details exposed; verified submissions only; offline remains playable; explicit owner approval of database/project settings before live integration. |
| 6 — Events and launch | Seasonal curated cosmetic rewards, accessibility and performance audit, browser/device testing, opt-in privacy-preserving telemetry. | Browser smoke suite passes; offline/update tested; metrics documented; production deployment after review. |

## Implementation detail

- Keep gameplay and drawing in existing modules. Add pure progression/rules modules with CommonJS exports for tests and browser globals for the page. Use versioned storage and tolerate missing/corrupt storage.
- Achievements are permanent local milestones: merge chains, cats discovered, completion count, recovered danger and daily stars. Honor old collection/streak progress where facts are known; never invent past runs.
- Secret variants are unlockable, optional visual treatments (calico, midnight, golden, cosmic). Keep exact normal cat identity, size, physics and scoring; allow turning them off.
- Cat biographies and expressions should reinforce the original character designs. Keep any extra particles bounded, skip motion under reduced-motion preferences, don't use frame-dependent gameplay buffs.
- Weekly competitions first work without a server; call them local weekly challenges rather than claiming global rankings. Online rankings require backend provisioning and validation.
- Track only local aggregates by default. If telemetry is added, document purpose, retention, opt-in, identifiers and deletion; never claim local data measures population retention.

## Quality gates (every phase)

1. `node test.js quick` (existing 60-check engine suite).
2. `node test-extras.js` (sharing, dates, cosmetics, journal).
3. `node test-progression.js` (unlock, sanitization, retention, achievement and weekly rules).
4. `node test-browser.cjs` (Playwright with chromium installed): desktop, mobile 320/360/390, reduced-motion, save/reload, keyboard, score cards, offline and challenge results.
5. Verify versioned service worker and cached asset URLs; leave main unchanged if browser coverage is unavailable.

## Scope decisions

The first release aims for engagement without monetization or accounts. Local rewards and weekly events are useful before a backend exists. Real cross-device rankings, online tournaments, global analytics and seasonal publishing remain gated by backend/access and release validation.

## Release checklist

- [x] Verify all automatic tests and browser smoke suite (GitHub Actions run 52585078129).
- [ ] Play several real runs on iOS/Android and desktop.
- [ ] Test old saved games and offline update behavior.
- [ ] Review accessibility and performance.
- [ ] Review draft pull request and merge into main only when approved for release.

## Implementation log — 2026-12-29

- Implemented phases 1–3 initial local release: bounded chain effects and recovery cues; 14 deterministic achievements; four equipable visual variants; 15 character profiles; end-of-run chain, merge and next-achievement summary; resume metadata.
- Implemented phase 4 local weekly challenge rotation with deterministic seed, UTC boundary, separate saved game and best record, and no current daily streak credit. Weekly results can be shared but are not verified rankings.
- Tests: existing 60 engine checks, sharing/journal suite, new progression suite, JS syntax and HTML ID static checks; cosmetic rendering smoke test. Browser suite expanded but Chromium is absent from the current runner. Main unchanged.
- Pending: actual device/browser checks, seasonal events, connected accounts/verified submissions/leaderboards, consent and launch analytics. Build and release these after reviewing the local gameplay.

- GitHub Actions validation completed successfully (engine, sharing, progression, Playwright desktop/mobile). [Passing run](https://github.com/Zach-Smith1/too-many-cats/actions/runs/52585078129). Real-device iOS/Android testing and connected competition remain outstanding.

## Illustrated album

All 15 portraits use the same character renderer as the board. Six landscapes are cached for play and shown at full contrast in collection art. The date selects the featured season in UTC. All 12 postcard goals stay available in every season and use a personal best from a single finished run. Progress lives on the device. The album does not alter the random seed, hitboxes or scores. Run the progression and browser suites to check unlocks, persistence, touch replay, reduced motion, and layout.

The original Marmalade app icons and social preview are generated with `node make-art.cjs` using @napi-rs/canvas. The application itself uses browser Canvas and requires no build step.
