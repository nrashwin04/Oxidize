# Oxidise UI audit

30 December 2026 · [Application revision 225f365](https://github.com/nrashwin04/oxidise/commit/225f365) · Antislop 4.1.10 · After mode

**Start with findings 1, 2 and 3.** A phone can hide the Run icon, selecting a line makes some code harder to read, and a saved bookmark can disappear. These directly affect writing, reading and returning to code.

This is a report only. The priorities follow the skill's rule categories. High includes mandatory checks even when the practical impact is small. Within each group the most consequential items come first. Each entry includes a way to verify a future fix.

## High priority

1. **Run falls outside the phone toolbar.** R-03. In a fresh 320 px Playground, New, Open .py and both switches occupy nearly the full row. The 36 px Run button starts at x=308 and ends at 344. With a valid one-line file loaded its icon starts at x=317.6. Only a sliver fits. At 340 px the button still crosses the edge. At 360 px it fits. The document itself reports zero overflow, so a page-width assertion misses this. Check the whole button rectangle in both an empty and a runnable draft. [Toolbar](playground/src/main.tsx#L496) · [Phone sizing](playground/src/studio.css#L416)

2. **Linked lesson highlights reduce keyword contrast.** R-25. At 320 px open References and Borrowing and select the first Python line. The 13 px purple keyword `def` uses #C678DD on #202B39, about 4.86:1. The selected line adds 21% amber over the background, yielding roughly #4A4238 and 3.35:1. That falls below the 4.5:1 normal-text threshold precisely where the reader is looking. Check every syntax color in the selected and resting states of both panes. [Lesson tokens and selection](playground/src/ui/learn.css#L261)

3. **A bookmark can look saved and then disappear.** R-27. With browser storage writes blocked in an isolated session, I saved one card and the Saved filter showed one example. After visiting Roadmap and returning to the library, Saved showed “No saved examples yet.” The write failure is swallowed and the state belongs to the unmounted page. A learner needs a visible persistence warning and a way to retain the selection for the visit. Test both navigation and reload with writes blocked. [Bookmark handler](playground/src/ui/ExampleLibrary.tsx#L69)

4. **The mobile controls are hard to hit accurately.** R-03. At 320 px the example's draft switch was 23 × 25 px, the settings and share buttons 38 × 35, lesson copy 30 × 30, the two editor switches 27 px high and code rows 18 px high. Each is smaller than the skill's 44 px target. The highest risk is tapping an adjacent source line. Prioritize standalone controls and provide a generous way to move through mappings without inflating every code row. [Header](playground/src/style.css#L251) · [Switches](playground/src/studio.css#L425) · [Lesson code](playground/src/ui/learn.css#L257)

5. **Keyboard focus disappears when a lesson opens.** R-32. In the desktop reader, focus moves programmatically to the article. Edge reported it as the active element with outline style `none`. A keyboard user loses the cue for where navigation resumed. Check entry from the roadmap and the first Tab and Shift+Tab after changing lessons. [Focus transfer](playground/src/ui/Learn.tsx#L180) · [Article style](playground/src/ui/learn.css#L242)

6. **Some chapter titles break in the middle of words.** R-03. At 320 px the three-column roadmap gives a caption about 82 px. Chapter 4 rendered “Understandin” followed by “g Ownership”. Long titles become difficult to scan beside the curved path. Check all 21 captions at 320 and 375 px for word boundaries and track clearance. The complete official title should stay available in the chapter panel. [Caption width](playground/src/ui/TopicRoadmap.tsx#L455) · [Wrapping](playground/src/ui/topic-roadmap.css#L389)

7. **Share can announce an empty program as ready.** R-27, R-38. On an empty draft the dialog offers Copy link for a URL ending in `#/share/`. Opening that fragment displays “A shared Python program is ready to open.” There is no source to inspect. Check empty, whitespace-only, valid and oversized drafts so the message describes what the recipient will actually receive. [Share encoding](playground/src/ui/share.ts#L4) · [Incoming notice](playground/src/main.tsx#L461)

8. **Search and link fields lose visible context.** R-39. The library and lesson searches use placeholder text and accessible names. The placeholder disappears after typing. The share field has an accessible name, but the explanation that the URL contains readable Python is a hover title. Touch users cannot reliably discover that detail. Check each field while populated and on touch. Keep the requested compact link-and-copy layout. [Library](playground/src/ui/ExampleLibrary.tsx#L147) · [Reader](playground/src/ui/Learn.tsx#L352) · [Share](playground/src/ui/Dialog.tsx#L57)

9. **Navigation and comparison interactions have uneven semantics.** R-39. Main destinations and the two Learn destinations use buttons with hash-changing handlers. They lose normal link actions such as opening a new tab. Library card bodies use a clickable div and mapped comparison lines use clickable code elements. The Compare button and step controls do provide alternate access. Verify native link actions and direct keyboard selection of a mapped line. [Header](playground/src/main.tsx#L378) · [Learn navigation](playground/src/ui/LearnNavigation.tsx#L10) · [Cards](playground/src/ui/ExampleLibrary.tsx#L107) · [Comparison](playground/src/ui/ExampleComparison.tsx#L76)

10. **The page outline does not identify three destinations.** R-39. Edge found zero visible H1 elements on Playground, Roadmap and Example Library. The landing page and lesson each had one. The browser title is shared across routes. Verify screen-reader heading navigation and browser history. An accessible route heading can preserve the intentionally compact layout. [Document](playground/index.html#L38) · [Main routes](playground/src/main.tsx#L442)

11. **The landing wordmark is discovered late.** R-40. The image has explicit dimensions, but React inserts it after the app starts and it lacks high fetch priority. The initial HTML only contains the root mount. Check the cold-load request order for the actual wordmark before deciding whether to preload it. No field performance score was measured. [HTML](playground/index.html#L41) · [Wordmark](playground/src/ui/GlyphMorph.tsx#L22)

12. **A failed run can display an ambiguous dash.** R-02, R-27. A missing Python or Rust result renders an em dash while a completed program with empty stdout gets “No output”. A reader cannot tell from the dash which stage was skipped. Name the missing stage using the actual execution state. This finding comes from source inspection. [Output](playground/src/ui/Output.tsx#L142)

## Medium priority

13. **The typography changes voice inside the same workspace.** R-06. The global UI loads Inter despite the project's explicit type rule. Settings and inspector tabs use IBM Plex Sans. Source code has a clear reason to use JetBrains Mono. The mismatch is most visible when opening Settings over the editor, and the 10 to 11 px secondary labels make the hierarchy harder to follow. Compare navigation, tabs, dialogs and the roadmap at the same zoom. [Type rules](typographyrules.txt#L1) · [Global font](playground/src/style.css#L15) · [Dialogs](playground/src/studio.css#L24) · [Tabs](playground/src/components/ui/animated-tabs.css#L1)

14. **Routine controls rise and cast a shadow on hover.** R-12, R-19. The base button rule applies the same lift and shadow to ordinary buttons, with local exceptions for tabs and roadmap nodes. On inline controls this introduces movement while the pointer is trying to select a target. The moving tab indicator already communicates selection. Compare hover on settings, file controls and inspector tabs without moving the pointer between frames. [Global hover](playground/src/style.css#L56) · [Tab exceptions](playground/src/components/ui/animated-tabs.css#L16)

## Low priority

15. **Settings leaves Replay alone on a new row.** R-31. At 320 px Fleck and the animation selector share a row. Replay wraps to the far left below the sprite, separated from the selector it operates. The second row reads like a separate setting. Check the grouping with a long clip name at 320 and 390 px. [Gallery markup](playground/src/fleck/Fleck.tsx#L147) · [Wrapping](playground/src/style.css#L838)

16. **Preview truncation can hide the actual translation.** R-31. At 320 px the Variables and types card shows the Python assignment, while the matching Rust string ends mid-literal. Compare opens the full example. Check whether each card's chosen excerpt still communicates its teaching point in a single column. [Excerpt selection](playground/src/ui/ExampleComparison.tsx#L62) · [Code preview](playground/src/ui/example-library.css#L186)

## Verification and limits

The local production build was inspected in Edge at 320, 440 and 1440 px, with targeted checks at 340, 360, 375 and 390 px. I reviewed screenshots of the landing page, blank editor, lesson, roadmap, library, Settings and Share. A separate live pass on oxidise.dev checked the header, Fleck, Memory and Run options. The static site directs users to compile locally. The local runner supports actual execution. No application source or tests were edited for the audit.

**R-35 fails the complete verification requirement.** The existing Playwright suite returned 53 passes and two failures. These are test coverage issues, separate from the 16 UI findings.

- The inspector keyboard test uses a page-wide indicator selector which now matches both the header and drawer. A scoped check found one drawer indicator and ArrowRight changed Memory to Output. The original assertion still fails. [Inspector test](playground/spec/app.spec.ts#L45)
- The mobile memory test hardcodes port 4173. The audit preview ran on 4195, and the test timed out before opening the page. Live checks showed the story and diagram at 390 and 440 px. An early tap at 320 px showed the selection hint instead. Translation timing and selected source line need a controlled retest before attributing that difference to screen width. [Memory test](playground/spec/app.spec.ts#L240)

| Surface | Observed behavior |
| --- | --- |
| Landing | Logo toggled to the description and back. Guide opened. Start coding entered the editor. Reduced-motion cases passed. |
| Playground | Local file loading, copying, Rust download, draft isolation, edits, Error Lens repairs, linked highlighting and resizing passed. Run accepted stdin and compared output. |
| Inspector | Drawer opened and closed. Touch tabs switched panels. Three borrowing steps, moves, mutation and Fleck reactions passed. See the two test limitations above. |
| Settings and Share | Settings opened, font size changed, gallery clips replayed, Escape closed dialogs and copy feedback worked. Clipboard access was granted in the automated tests. |
| Learning | Chapter 1 advanced to 2. A single confirmation advanced 4 through 6 to 7. Refresh, undo checks, lesson search, completion, examples and restoration were exercised. |
| Library | Difficulty, saved filters, full comparisons, touch selection and opening an example worked. An unmatched search produced an empty state. Show all examples restored 23 cards. |

No uncaught page errors were logged during the sampled route sweep. Every individual combination of lesson, control and state was not exercised. Contrast measurements cover sampled colors only.

## Remaining antislop checks

The reference direction is a compact dark code editor for Python learners, with paired source views, a pixel-art progress map and Fleck. The audit uses energy 2, rhythm 2 and motion 2. These describe the existing design. The purpose of the review is to find where the interface gets in the way of learning.

| Mandatory rule | Result and evidence |
| --- | --- |
| R-02 | Fail, finding 12. |
| R-03 | Fail, findings 1, 4 and 6. |
| R-17 | Pass. The roadmap counts confirmed chapters and the library count follows its filtered records. |
| R-18 | N/A. No testimonials. |
| R-23 | Pass. The supplied logo, Fleck and requested navigation are identifiable in the shipped interface. |
| R-24 | Pass. Playground, Learn Rust, Roadmap and Example library each opened their destination. |
| R-25 | Fail, finding 2. |
| R-26 | Pass for exercised actions. Saving, filtering, downloading and copying produced observable results under normal storage conditions. |
| R-27 | Fail, findings 3, 7 and 12. |
| R-28 | N/A. No FAQ. |
| R-32 | Fail, finding 5. |
| R-33 | Pass for inspected features. Layout and behavior are defined directly in React and CSS. |
| R-34 | N/A. Single dark theme. |
| R-35 | Fail. The two test failures and partial coverage are recorded above. |
| R-36 | Pass. Predictions, recorded checks and matching executions are labeled separately. |
| R-37 | Pass. Project guidance specifies an editor-first workspace, branded colors, mascot and roadmap. |
| R-38 | Fail, finding 7. |
| R-39 | Fail, findings 8 through 10. |
| R-40 | Fail, finding 11. |

| Technique | Result and reason |
| --- | --- |
| R-01 | Pass. Blue and copper identify the source and target languages. |
| R-04 | Pass. File, copy, gear, bookmark and play icons describe their actions. |
| R-06 | Fail, finding 13. |
| R-07 | Pass. The owner requested matching graph paper to connect the two learning destinations. |
| R-08 | Pass. Arrows indicate progression, opening a destination or leaving for a reference. |
| R-09 | Pass. The current chapter marker carries actual progress information. |
| R-10 | Pass. Solid panels separate the editor, navigation and dialogs. |
| R-12 | Fail, finding 14. |
| R-13 | Pass. The roadmap glow locates the current chapter. |
| R-14 | Pass. Uniform example cards support quick comparisons across equivalent records. |
| R-19 | Fail, finding 14. The tab transition and Fleck walk do communicate state changes. |
| R-22 | Pass. Fleck guides chapter movement and reacts to code events. |

| Liveliness | Result and evidence |
| --- | --- |
| Dials | Pass. The audit baseline is 2/2/2 as stated above. |
| Consistency | Fail. General button motion competes with purposeful transitions in finding 14. |
| Focus | Pass. Start coding, the active source pair, current chapter and selected example each anchor their view. |
| Spacing | Fail. The narrow toolbar and gallery break grouping in findings 1 and 15. |
| Accent | Pass. Orange identifies selection and progression. Syntax and language colors carry separate meanings. |
| Motif | Pass. The split-O, paired code colors and Fleck recur across the app. |
| Design read | Pass. The existing product brief and typography guide establish the review baseline. |

| Craft or consistency rule | Result and evidence |
| --- | --- |
| C-1 | Fail. The type and hover defaults lack a consistent role, findings 13 and 14. |
| C-2 | Fail. The clipped action and disappearing bookmark impair use. |
| C-3 | Pass. The guide presents real translation stages and cards contain working examples. |
| C-4 | Fail. Narrow viewports, keyboard focus and blocked storage expose gaps. |
| C-5 | Pass. No invented social proof or performance figures found. |
| R-05 | Pass. Paired panes, a map and a searchable library fit different learning tasks. |
| R-11 | Pass. File tabs, cards and round chapter nodes have distinct silhouettes. |
| R-15 | Pass. Start coding, Compare and Open in Playground describe their destinations. |
| R-16 | Pass. Sampled copy names language concepts and actions without marketing superlatives. |
| R-20 | Pass. Fleck and the rust progression remain recognizable even without the wordmark. |
| R-21 | Pass. The dark palette serves the editor and syntax highlighting. |
| R-29 | Pass. The extended palette codes syntax, ownership and diagnostic states. |
| R-30 | Pass. The chapter path and side-by-side translations have a product-specific composition. |
| R-31 | Fail. Findings 15 and 16 show where spacing and excerpt choices obscure related information. |
