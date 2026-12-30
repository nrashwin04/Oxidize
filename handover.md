# Oxidise handover

Updated 30 December 2026. Start with this file and the latest checkpoint in [PROGRESS.md](PROGRESS.md). Update this handover after every major UI change.

## Release

**30 December 2026 · Light mode release.** Dark remains the default. The pixel moon and sun show the active theme. The 44 px switch sits at the landing page’s upper right, beside Share on desktop and between Download and Share on mobile when both actions are present. Ashwin dropped the split-logo toggle. Keep the original wordmark interactions. Start coding stays yellow in dark mode and turns blue with yellow accents in light mode.

The switch stores `oxidise.theme` locally. The center band expands vertically over 700 ms. Reduced motion, static Fleck or missing View Transitions skip the page wipe. The palette in playground/src/theme.css and Monaco’s oxide-light theme preserve the two code surfaces. The production build, offline checks, map checks and 64 Edge tests passed. Verified phone touch, desktop dialogs and the fallback. Pages status pending at commit time. The previous deployed revision was [5a81206](https://github.com/nrashwin04/oxidise/commit/5a81206).

**30 December 2026 · Mobile, contrast and bookmarks.** Local changes verified for main on top of f7d4a00. Pages status pending at commit time. On narrow phones New and Open use labeled icons so Run stays visible. The lesson reader has previous and next controls in both files, stronger syntax contrast and a darker selection. Compact roadmap captions keep full chapter names in the panel and accessible labels. Card previews wrap on phones. If bookmarks cannot persist, the library reports whether they survive a reload in the same tab or only navigation within the current page.

[GitHub Pages deployed the mobile release](https://github.com/nrashwin04/oxidise/actions/runs/52703835229). Live checks at 320, 390 and 440 px confirmed the two-row header and 96 px Fleck canvas.

The application revision is [225f365](https://github.com/nrashwin04/oxidise/commit/225f365). It includes the mobile header fix and larger Fleck sprites. The earlier detailed [project history](https://github.com/nrashwin04/oxidise/blob/225f365/handover.md) is preserved in Git. Current source and later decisions take precedence over historical build targets.

The canonical repository is [nrashwin04/oxidise](https://github.com/nrashwin04/oxidise). A push to main runs GitHub Pages for [oxidise.dev](https://oxidise.dev). The desktop workspace is a separate copy without Git metadata. Compare against the latest main and use a clean checkout for publication. Preserve repository-only files including CNAME, LICENSE, documentation and collaborator changes. Push only on Ashwin's request.

## What users see

- The landing page opens first. The original split-O wordmark morphs into the product description. The editor uses the same bundled image. Keep the landing transition and the approved Fleck sprites.
- The Playground opens with a blank Python draft. Learn examples open separately. The toolbar groups Error Lens, Link lines and Run. Share creates a link containing the Python source. Settings controls editor type size and Fleck. The static site offers execution guidance. Local preview supports compilation and sandboxed execution.
- Playground and Learn Rust are visible across screen sizes. At 480 px and below the header uses two rows. Lesson layout begins below both rows. Phones show Fleck on a 96 px canvas in lessons and the Playground. A large enough expanded drawer uses 144 px.
- Motion indicators connect the main navigation, learning destinations, difficulty filters and inspector tabs. Keep keyboard controls, touch targets and reduced motion.
- Learn Rust and the roadmap share 21 chapters and 80 learning entries. Chapter 2 is a standalone guessing game. The Appendix is separate. The 19 original examples remain available. Some sections still need richer interactive material.
- A fresh browser starts at Chapter 1 with 0 of 21 confirmed. Section progress and chapter confirmations are separate. Confirming the current chapter advances through consecutive fully studied chapters to the first gap. Explicitly confirming a later chapter can leave a gap. Fleck stays at the earliest unconfirmed chapter. Undoing a section revokes its chapter confirmation.
- The Example Library uses a grid with search, difficulty, topic filters, saved examples and comparisons. Its backdrop matches the roadmap.

## Working files

- Rust translation, diagnostics and mappings live in crates/oxidize-core. The CLI and Wasm bindings share that engine.
- playground/src/main.tsx assembles routes, the workspace and drawer. See style.css, studio.css, ui/Dialog.tsx and components/ui/animated-tabs.tsx.
- playground/src/ui contains Learn.tsx, TopicRoadmap.tsx, ExampleLibrary.tsx, LearnNavigation.tsx and the associated styles. Follow chapters.ts, rustBook.json and topicProgress.ts for book order and saved progress.
- Follow [UI_UX.md](UI_UX.md) and [typographyrules.txt](typographyrules.txt) with the current Fleck and navigation decisions above. Preserve existing art and ask before a major redesign.

## Verification

From a checkout with Rust, the required Wasm targets and Node installed, run these commands in PowerShell.

```powershell
cargo test --locked --workspace
Set-Location playground
npm ci
npm run build
npm run test:offline
node scripts/test-map.mjs
npm test
```

Run npm run preview from playground for manual checks. Playwright starts a separate preview. If port 4173 is busy, set `$env:OX_TEST_PORT = "4287"` before running npm test. The mobile fixes passed the Rust workspace tests, production build, offline and map checks, and all 61 Edge tests. All six mobile audit tests passed again with the runnable file case. A 320 px visual check covered the editor, lesson, roadmap and library.

## Design review

The [After audit](slopdetected.md) records 16 findings against 225f365. The mobile changes address findings 1–3 and improve touch controls, roadmap titles, Settings and library previews. The inspector test now scopes the indicator to the drawer and the mobile memory test follows the configured preview URL. The remaining audit findings are separate work.
