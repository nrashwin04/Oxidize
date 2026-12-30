# Oxidise handover

Updated 30 December 2026. Start with this file and the latest checkpoint in [PROGRESS.md](PROGRESS.md). Update this handover after every major UI change.

## Release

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

Run npm run preview from playground for manual checks. Playwright starts a separate preview and expects port 4173 to be free. Edge worked outside the restricted shell. The mobile release passed TypeScript, production builds, targeted Edge tests and phone layout checks including 440 × 956. These results cover the tested cases.

## Design review

Antislop 4.1.10 is installed locally from miqdadbadjuber/anti-slop. The [After audit](slopdetected.md) records 16 findings with verification steps. Start with the clipped Run icon on narrow phones, reduced contrast on selected lesson lines and lost bookmarks when storage is blocked. Ashwin requested a report only. No audit fixes were made.

The full Edge suite passed 53 of 55 checks. The inspector test matched two tab indicators and the mobile memory test targeted port 4173 while the audit used 4195. Both remain unresolved. See the report for manual checks and limitations.
