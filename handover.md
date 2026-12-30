# OXIDISE — COMPLETE PROJECT HANDOVER

## Latest UI handoff — 30 December 2026

Update this section after every major UI change. Entries below describe the current behavior and supersede older roadmap and Playground details in this handover.

- **Mobile lesson header, local after deployment.** The shared header takes up both rows through 480 px. The lesson selector sits below navigation. Edge verified clearance from 320 through 760 px, including 440 × 956.

- **Mobile Fleck, local after deployment.** The lesson explanation and Playground use a 96 px canvas on phones. Expanded drawers with enough room use 144 px. Five Edge checks passed, including the updated iPhone sizing check. Verified layout at 320, 390, 414 and 430 px.
- **Deployment.** Main revision 03d76ed includes the navigation and other UI changes below. Pages run 52702427437 succeeded. Fresh sessions on oxidise.dev showed the top navigation and Chapter 1 with zero progress at 390 and 1440 px.

- **Mobile navigation.** Playground and Learn Rust are directly accessible in the header. At 480 px and below they share a full-width second row. A download icon offers Rust and Cargo exports when valid Rust is available. Edge verified navigation and Chapter 1 defaults at nine widths from 320 to 1440 px.

- **Main release.** New learners start at Chapter 1, Getting Started, with 0 of 21 chapters complete. Verified at 390 and 1440 px in clean Edge sessions. Returning learners resume their own browser progress. The following UI changes ship together in this revision.
- **Navigation and difficulty transitions.** The same 21st spring moves the header underline between Playground and Learn Rust, and the selected background between Roadmap and Example library and among the four difficulty filters. Edge verified transitions at 1440 px, both Learn groups at 390 and 320 px, and instant switching with reduced motion at 1440 px. TypeScript, Vite and lesson rendering passed.

- **Published baseline.** GitHub main `0aec2b5` contains the shared 21-chapter Rust Book curriculum, Fleck's roadmap walk assets, and the grid-only Example Library. GitHub Pages run `52698785293` succeeded.
- **Playground controls and brand.** Run/Stop sits next to Error Lens and Link lines. The Play icon highlights green on hover and keyboard focus. Share and Settings sit at the top right. Share has a link field and copy action. Settings uses the Learn palette and IBM Plex fonts, and the gear rotates on hover when motion is enabled. The landing glyph morph and editor header use the same bundled original logo.
- **Animated inspector tabs.** Explain, Memory, and Output use the supplied 21st Motion component adapted to project CSS. A pill follows the active tab. Arrow keys, Home, End, touch, and reduced motion are supported. Escape and the drawer toggle retain their existing behavior.
- **Roadmap confirmation and Library texture.** Returning from the Book selects Fleck's current chapter when its sections are ready to confirm. Completing it confirms consecutive chapters whose required sections are all done and stops at the first unfinished chapter. Fleck walks once to that destination and the roadmap follows along on small screens. Confirming a chapter explicitly selected out of order applies to that chapter. Completed discs use an outlined pixel checkmark. The Example Library uses the roadmap's subtle 24 px grid behind its cards.
- **Verification.** The production build, offline suite, map checks and 21 targeted Edge checks passed. All five roadmap checks passed again after covering return from a Chapter 6 lesson at 390 and 1440 px. A separate iPhone-sized Fleck width check expects 48 px and measures 45.6 px on both the published baseline and local build.

## 1. Purpose of this document

This document transfers the development context of Oxidise to a new ChatGPT account, Codex session or development agent.

Read this entire document before modifying the project.

Do not rebuild the project from scratch. Continue from the existing implementation.

The project has undergone several iterations, and some recent changes were implemented locally but were not pushed to GitHub.

The local project may therefore be ahead of the remote repository.

Treat the actual source code as the final authority regarding implementation status. Some features described here were reported as implemented in previous sessions but require independent verification.

---

## 2. Project information

Project name: Oxidise

Developer: Ashwin Salil Nair

GitHub repository:
https://github.com/nrashwin04/oxidise

Production domain:
https://oxidise.dev

Verify the configured production domain against the repository and deployment settings before making deployment changes.

Previous Windows project directory:

C:\Users\Niwssa\Desktop\Oxidise Transpiler

The directory may be different on the new machine or workspace.

Frontend directory:

playground/

Official Rust Book:

https://doc.rust-lang.org/book/

Official Rust Book table of contents:

https://doc.rust-lang.org/book/toc.html

Official Rust Book repository:

https://github.com/rust-lang/book

---

## 3. Core project vision

Oxidise is a Python-to-Rust transpiler and interactive Rust learning platform.

The long-term goal is to allow someone familiar with Python to transition into Rust without having to learn everything from scratch.

The project should provide:

- Python-to-Rust source code translation.
- Idiomatic Rust output wherever possible.
- Detailed translation diagnostics.
- Explanations of differences between Python and Rust.
- Ownership and borrowing visualizations.
- An interactive code playground.
- A complete Rust learning roadmap.
- An example library.
- Interactive educational experiences.
- A VS Code extension as a potential future deliverable.

Oxidise should eventually become a useful standalone developer tool, rather than just a portfolio demonstration.

It should not be presented as supporting all Python constructs until that support has actually been implemented and tested.

---

## 4. Transpiler philosophy

The original vision is a one-to-one Python-to-Rust transpiler.

Given Python source code, Oxidise should produce equivalent Rust source code using existing Rust language constructs and appropriate Rust libraries.

The output should preserve Python behaviour wherever reasonably possible.

Avoid relying on:

- Embedded Python interpreters.
- Python runtime bindings as the default solution.
- PyO3 as a substitute for actual transpilation.
- Executing Python behind a Rust wrapper.
- Unnecessary custom runtime abstractions.
- Pretending unsupported functionality works.

When a Python feature has no direct Rust equivalent:

1. Identify the unsupported construct.
2. Explain why it cannot be directly translated.
3. Suggest an appropriate Rust alternative.
4. Provide an alternative implementation when possible.
5. Clearly distinguish exact translations from approximations.

Python imports and third-party libraries are a particularly difficult area.

Do not assume every Python package has an equivalent Rust crate.

Where an equivalent exists, explain the dependency and any behavioural differences.

---

## 5. Transpiler functionality and historical issues

Previous development and testing covered constructs including:

- Variables.
- Assignment.
- Reassignment.
- Variable shadowing.
- Integer arithmetic.
- Floating-point arithmetic.
- Boolean expressions.
- Conditional statements.
- Comparison operators.
- Chained comparisons.
- Short-circuit evaluation.
- For loops.
- While loops.
- Python range().
- Range start and stop arguments.
- Loop else clauses.
- Comments.
- Dictionaries.
- Scalar types.
- String values.

Historical issues included:

- Python comments not consistently becoming Rust comments.
- Chained comparisons such as a < x < b.
- Reassignment and Rust mutability.
- Variable shadowing.
- Loop else behaviour.
- Short-circuit type mismatches.
- Comparisons involving incompatible scalar types.
- Mixed-type dictionaries.

Some of these issues were subsequently reported as fixed.

Do not assume that all of them remain broken or that all of them are now supported.

Run the existing test suite and add regression tests to establish the current status.

A custom PyDict representation was previously explored for mixed-type dictionaries, including variants for:

- Text.
- Int.
- Float.
- Bool.

Prefer native Rust collections when Python values are homogeneous.

For example, a Python dictionary with string keys and integer values should ideally translate to an appropriate HashMap rather than an unnecessarily complicated custom representation.

Python-specific semantic differences that need attention include:

- Negative floor division.
- Negative modulo.
- Truthiness.
- Short-circuit operand return behaviour.
- Dynamic typing.
- Integer overflow.
- Mutable references.
- Aliasing.
- Collection ordering.
- Exception handling.
- Loop else clauses.
- Unicode string indexing.
- Default arguments.
- Optional values.

Maintain an honest supported/unsupported feature list.

---

## 6. Technology and architecture

The frontend uses a React/Vite-based playground with TypeScript.

The transpiler is Rust-based.

Inspect the repository to determine the exact current architecture, dependencies, backend integration, WASM integration if present, and build commands.

Do not invent file paths or module names without inspecting the project.

Before modifying anything:

- Read AGENTS.md if present.
- Read README.md.
- Inspect package.json.
- Inspect Cargo.toml.
- Inspect the existing test structure.
- Inspect the frontend routing.
- Inspect shared UI components.
- Inspect the mascot asset system.
- Inspect the learning curriculum and progress storage.
- Inspect the current Git status.

Preserve the existing architecture unless a change is genuinely necessary.

---

## 7. Design philosophy

Oxidise should feel like a polished developer tool with a distinctive identity.

The design should combine:

- Professional developer-tool aesthetics.
- Python and Rust visual identities.
- Restrained use of pixel art.
- Functional, readable interfaces.
- Subtle educational gamification.

Avoid generic AI-generated SaaS aesthetics.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Random decorative elements.
- Unnecessary rounded cards.
- Oversized marketing headings inside tools.
- Excessive animations.
- Unnecessary layout controls.
- Repeated navigation.
- Inconsistent page backgrounds.
- Features that exist only for decoration.

The project already has an established visual language.

Do not redesign the entire project without approval.

---

## 8. Visual identity

Primary visual references:

Python blue:
#3776AB

Python yellow:
#FFD43B

Rust orange:
#CE412B

Bright Rust orange:
#F74C00

A previously used dark background:
#0D1117

These are reference colours, not a requirement to replace existing design tokens.

The roadmap currently uses a navy-toned background.

The Example Library should use the same general navy palette.

The exact existing roadmap colour tokens should be reused rather than introducing visually similar but independently defined colours.

The Python editor can use subtle blue accents.

The Rust editor can use subtle orange or brown accents.

Maintain sufficient contrast and readability.

---

## 9. Mascot history

The original mascot was named Oxy.

Oxy went through multiple concepts:

- Python snake and Rust crab hybrid.
- Twin-headed snake.
- Griffin.
- Minotaur.
- Chunky 8-bit minotaur with goofy eyes.

The final current mascot is no longer Oxy.

Oxy was replaced by Fleck.

Do not restore Oxy as the primary mascot.

---

## 10. Fleck — current mascot

Fleck is an original pixel-art rusty-spotted cat.

The design was inspired by a small, chubby cat with rust-coloured markings and a Python-themed snake scarf.

Character characteristics:

- Large round head.
- Small body.
- Stubby legs.
- Small rounded ears.
- Long upward-curled tail.
- Warm grey-brown fur.
- Rust-orange flecks.
- Cream muzzle.
- Cream belly.
- Two cream markings between the eyes.
- Large dark eyes.
- Small blue snake wrapped around the neck.
- Yellow snake belly.
- Snake head protruding to one side.

Reference palette:

Fur:
#A08672

Rust:
#B7410E

Cream:
#F3E5D0

Eyes:
#2B1B17

Snake blue:
#3776AB

Snake yellow:
#FFD43B

Art direction:

- Chunky retro pixel art.
- Crisp square pixels.
- Simple shapes.
- Minimal shading.
- No unnecessary gradients.
- No anti-aliasing.
- Consistent character proportions.
- Transparent backgrounds where appropriate.

Use the actual approved Fleck assets.

Do not generate a visually different replacement mascot.

---

## 11. Fleck sprite and animation requirements

The user supplied approved Fleck walking GIFs for both directions.

These should be used for roadmap movement.

Previous verification reportedly established:

- Both walking animations matched the approved sprite artwork.
- Sixteen frames were checked.
- Frame timing alternated between approximately 170 ms and 130 ms.

Verify the actual GIF metadata and assets if changing the animation implementation.

Do not replace the approved walk cycle with:

- CSS bouncing.
- A static image sliding across the screen.
- An unrelated generated walking animation.
- A distorted or stretched sprite.

Use pixelated rendering where appropriate.

Maintain consistent scale between animation states.

Avoid sprite clipping.

The previous build reportedly included approximately 30 Fleck animation clips.

Inspect the actual animation registry to determine which are available.

A historical issue displayed "Fleck unavailable".

If this occurs:

- Check asset paths.
- Check case-sensitive filenames.
- Check animation manifest entries.
- Check Vite asset handling.
- Check production base paths.
- Check fallback behaviour.
- Check whether assets were committed.
- Check whether assets are included in the production build.

Do not hide the issue by silently replacing Fleck with an unrelated emoji or illustration.

---

## 12. Main application areas

The project includes or has plans for:

1. Landing page.
2. Python-to-Rust Playground.
3. Learn Rust roadmap.
4. Individual learning pages.
5. Example Library.
6. Memory and ownership visualization.
7. Settings.
8. Authentication-related functionality, where present.
9. Potential future VS Code extension.

The current repository should be inspected to establish the exact implementation status of each.

A collaborator previously added transition states to the application.

Those changes were merged into main.

Preserve the collaborator's transition implementation.

Do not overwrite newer navigation or landing-page changes with older local versions.

---

## 13. Playground requirements

The playground is the core developer tool.

It should support:

- Python source editor.
- Rust output editor.
- Translation.
- Syntax highlighting.
- Copying code.
- Clear diagnostics.
- Error explanations.
- Appropriate loading states.
- Responsive layouts.
- Integration with the Example Library.
- Integration with Learn Rust.

The visual direction is inspired by professional code editors.

One Dark Pro and JetBrains Mono were previously considered for editor styling.

Maintain the existing editor design unless explicitly asked to change it.

When opening a learning example in the Playground, preserve the relevant Python and Rust example context.

Do not unexpectedly erase a user's existing work without appropriate handling.

---

## 14. Memory visualization

A major educational goal is helping Python developers understand Rust memory management.

The memory tab should explain:

- Stack allocation.
- Heap allocation.
- Ownership.
- Moves.
- Copy semantics.
- Borrowing.
- Mutable borrowing.
- References.
- Lifetimes.
- Scope.
- Dropping values.
- String versus string slices.
- Collections.

Visualizations should be tied to the actual example where possible.

Avoid showing misleading memory diagrams.

If an example does not meaningfully demonstrate memory behaviour, provide an appropriate explanation instead of inventing a visualization.

The request to remove Stack from the Example Library refers to its layout mode.

It does NOT mean removing stack-memory education or the Memory tab.

---

## 15. Learn Rust — original implementation

The original Learn Rust implementation contained 19 lessons.

It organized topics into categories such as:

- First steps.
- Control flow.
- Ownership.
- Collections.

Existing lessons included:

- Your first Rust program.
- Variables and shadowing.
- Numbers and types.
- Integer arithmetic.
- Floor division and remainder.

The original lesson page contained:

- Global navigation.
- Left sidebar with lesson navigation.
- Topic search.
- Lesson completion progress.
- Breadcrumb navigation.
- Lesson title and introduction.
- Side-by-side Python and Rust examples.
- Code-copy buttons.
- Explain tab.
- Memory tab.
- Recorded output tab.
- Open in Playground button.
- Fleck explains section.
- What changes in Rust section.
- Try it section.
- Show answer disclosure.
- Completion button.
- Back to roadmap link.
- Right-side On this page navigation.
- Rust Book reference link.

The existing lesson page is valuable and should be preserved as the basis for the expanded curriculum.

Do not discard the 19 existing examples.

---

## 16. Learn Rust — roadmap design

The roadmap was redesigned as an interactive pixel-art learning journey.

The user provided multiple visual references.

The design should retain the existing Oxidise aesthetic while introducing a pixel-art chapter map.

Core requirements:

- All 21 Rust Book chapters.
- A winding path connecting chapters.
- Fleck walking along the path.
- Visible learning progression.
- Completed chapters becoming rusted.
- Subtle pixel-art details.
- Consistent navigation.
- Responsive mobile layout.

The desktop roadmap should aim to fit all 21 chapters on one screen at practical desktop viewport sizes.

Do not force everything into a single mobile screen at the expense of readability.

On smaller screens, a scrollable or responsive arrangement is acceptable.

Pixel-art styling should primarily be confined to the map.

The rest of the interface should retain the standard Oxidise design language.

---

## 17. Roadmap animation requirements

Fleck should move along the actual path between chapters.

Important previous feedback:

1. Fleck was moving over chapter bubbles.
2. Fleck should stand on top of the chapter rim.
3. The rust effect looked too animated.
4. Chapter bubbles kept popping or moving while hovered.
5. Hovering over a chapter became difficult because its position changed.

Required behaviour:

- Fleck stands on the upper rim of the current chapter.
- Fleck does not obscure chapter titles.
- Walking direction uses the correct approved GIF.
- The animation follows the connecting path.
- Fleck stops in a stable idle position.
- Chapter hitboxes remain stable.
- Hovering does not move the clickable target away.
- Chapter information remains accessible.
- Rust is primarily a visual progression state.
- Avoid excessively animated rust particles or spreading effects.
- Support reduced-motion preferences.

Prefer stable chapter positioning and subtle transitions.

Do not introduce hover-driven layout shifts.

---

## 18. Roadmap rust progression

The user requested that completed chapters become rusted as Fleck progresses.

The intended visual metaphor is that learning Rust leaves a rusted trail.

Completed chapter nodes should gain subtle rust-coloured textures or markings.

The rust effect should not look excessively cartoonish or animated.

Previously implemented or proposed states include:

- Unvisited chapter.
- Available chapter.
- Current chapter.
- Partially completed chapter.
- Ready for confirmation.
- Completed/rusted chapter.
- Fully completed roadmap.

A previous implementation included a steel-and-gold restoration effect when the entire roadmap reaches 100%.

This was reported as implemented but should be verified in the current code.

Do not expand or redesign that effect without user approval.

---

## 19. Critical curriculum mismatch — historical bug

The original roadmap and Learn Rust pages used inconsistent curriculum structures.

The roadmap had 21 chapters, but the Learn section still contained the original 19 lessons.

An intermediate roadmap implementation contained 47 subtopics.

This caused a serious mapping issue.

Example reported by the user:

- The user completed the First steps lessons.
- Returned to the roadmap.
- Chapter 2 was skipped.
- The roadmap displayed a topic that did not exist in the Learn sidebar.
- Roadmap progression did not match lesson progression.

The underlying problem was inconsistent curriculum definitions and incorrect mapping between lessons and chapters.

This must not recur.

The roadmap, lesson sidebar, progress tracker, navigation and chapter confirmation should all use one shared curriculum definition.

Do not maintain independently ordered chapter lists.

Do not use array positions as persistent completion identifiers.

Use stable chapter and section identifiers.

---

## 20. Current curriculum decision

The user explicitly requested that the Learn Rust curriculum match the official Rust Book.

Requirements:

- Start with Chapter 1: Getting Started.
- Include every main chapter through Chapter 21.
- Match official chapter titles.
- Match official numbered section titles.
- Preserve the official chapter order.
- Map each subtopic to its correct chapter.
- Include the standalone Chapter 2 guessing-game project.
- Keep the Appendix outside the roadmap.
- Provide a separate Appendix link.

The latest implementation reportedly contains:

- 21 chapters.
- 79 numbered sections.
- 1 standalone guessing-game project.
- 80 total learning entries.

This replaces the earlier 47-subtopic roadmap.

The official Rust Book table of contents is the authoritative source.

If the official book has changed, inspect its current contents before modifying the curriculum.

Do not silently add or remove chapters based on personal preferences.

---

## 21. Complete curriculum reference

The following is the curriculum structure intended for the latest implementation.

Verify exact wording against the official Rust Book.

### Chapter 1 — Getting Started

1.1 Installation
1.2 Hello, World!
1.3 Hello, Cargo!

Existing introductory examples should be mapped appropriately.

Variables, arithmetic and shadowing do not belong to Chapter 1.

### Chapter 2 — Programming a Guessing Game

One standalone project.

This chapter does not have numbered child sections in the official table of contents.

It must nevertheless have a dedicated learning entry and completion state.

It must never be automatically skipped because its numbered subsection list is empty.

### Chapter 3 — Common Programming Concepts

3.1 Variables and Mutability
3.2 Data Types
3.3 Functions
3.4 Comments
3.5 Control Flow

Existing lessons about variables, shadowing, arithmetic, numbers, floor division and remainder belong within the relevant Chapter 3 sections.

### Chapter 4 — Understanding Ownership

4.1 What Is Ownership?
4.2 References and Borrowing
4.3 The Slice Type

### Chapter 5 — Using Structs to Structure Related Data

5.1 Defining and Instantiating Structs
5.2 An Example Program Using Structs
5.3 Method Syntax

### Chapter 6 — Enums and Pattern Matching

6.1 Defining an Enum
6.2 The match Control Flow Construct
6.3 Concise Control Flow with if let and let else

### Chapter 7 — Managing Growing Projects with Packages, Crates, and Modules

7.1 Packages and Crates
7.2 Defining Modules to Control Scope and Privacy
7.3 Paths for Referring to an Item in the Module Tree
7.4 Bringing Paths into Scope with the use Keyword
7.5 Separating Modules into Different Files

### Chapter 8 — Common Collections

8.1 Storing Lists of Values with Vectors
8.2 Storing UTF-8 Encoded Text with Strings
8.3 Storing Keys with Associated Values in Hash Maps

### Chapter 9 — Error Handling

9.1 Unrecoverable Errors with panic!
9.2 Recoverable Errors with Result
9.3 To panic! or Not to panic!

### Chapter 10 — Generic Types, Traits, and Lifetimes

10.1 Generic Data Types
10.2 Traits: Defining Shared Behavior
10.3 Validating References with Lifetimes

### Chapter 11 — Writing Automated Tests

11.1 How to Write Tests
11.2 Controlling How Tests Are Run
11.3 Test Organization

### Chapter 12 — An I/O Project: Building a Command Line Program

12.1 Accepting Command Line Arguments
12.2 Reading a File
12.3 Refactoring to Improve Modularity and Error Handling
12.4 Developing the Library's Functionality with Test-Driven Development
12.5 Working with Environment Variables
12.6 Writing Error Messages to Standard Error Instead of Standard Output

### Chapter 13 — Functional Language Features: Iterators and Closures

13.1 Closures: Anonymous Functions that Capture Their Environment
13.2 Processing a Series of Items with Iterators
13.3 Improving Our I/O Project
13.4 Comparing Performance: Loops vs. Iterators

### Chapter 14 — More about Cargo and Crates.io

14.1 Customizing Builds with Release Profiles
14.2 Publishing a Crate to Crates.io
14.3 Cargo Workspaces
14.4 Installing Binaries with cargo install
14.5 Extending Cargo with Custom Commands

### Chapter 15 — Smart Pointers

15.1 Using Box<T> to Point to Data on the Heap
15.2 Treating Smart Pointers Like Regular References with Deref
15.3 Running Code on Cleanup with the Drop Trait
15.4 Rc<T>, the Reference Counted Smart Pointer
15.5 RefCell<T> and the Interior Mutability Pattern
15.6 Reference Cycles Can Leak Memory

### Chapter 16 — Fearless Concurrency

16.1 Using Threads to Run Code Simultaneously
16.2 Using Message Passing to Transfer Data Between Threads
16.3 Shared-State Concurrency
16.4 Extensible Concurrency with the Sync and Send Traits

### Chapter 17 — Fundamentals of Asynchronous Programming: Async, Await, Futures, and Streams

17.1 Futures and the Async Syntax
17.2 Applying Concurrency with Async
17.3 Working with Any Number of Futures
17.4 Streams: Futures in Sequence
17.5 A Closer Look at the Traits for Async
17.6 Putting It All Together: Futures, Tasks, and Threads

### Chapter 18 — Object-Oriented Programming Features of Rust

18.1 Characteristics of Object-Oriented Languages
18.2 Using Trait Objects to Abstract over Shared Behavior
18.3 Implementing an Object-Oriented Design Pattern

### Chapter 19 — Patterns and Matching

19.1 All the Places Patterns Can Be Used
19.2 Refutability: Whether a Pattern Might Fail to Match
19.3 Pattern Syntax

### Chapter 20 — Advanced Features

20.1 Unsafe Rust
20.2 Advanced Traits
20.3 Advanced Types
20.4 Advanced Functions and Closures
20.5 Macros

### Chapter 21 — Final Project: Building a Multithreaded Web Server

21.1 Building a Single-Threaded Web Server
21.2 Turning Our Single-Threaded Server into a Multithreaded Server
21.3 Graceful Shutdown and Cleanup

### Appendix — separate from roadmap

Provide a separate reference link to the official Appendix.

https://doc.rust-lang.org/book/appendix-00.html

The Appendix may contain references for:

- Keywords.
- Operators and symbols.
- Derivable traits.
- Development tools.
- Editions.
- Translations.
- Rust development and nightly features.

Appendix entries must not:

- Count toward the 21 chapters.
- Count toward roadmap completion.
- Block Fleck progression.
- Become required learning entries.

---

## 22. Shared curriculum architecture

The following is the desired architecture.

Inspect the actual implementation before refactoring.

Maintain a single curriculum source containing:

- Stable chapter ID.
- Official chapter number.
- Official chapter title.
- Optional shortened display title.
- Official Rust Book URL.
- Ordered learning entries.
- Stable section IDs.
- Official section numbers.
- Official section titles.
- Lesson content.
- Existing example references.
- Exercise references.
- Completion requirements.

The following consumers should derive their data from that source:

- Roadmap.
- Chapter nodes.
- Chapter detail panels.
- Lesson sidebar.
- Lesson breadcrumbs.
- Next and previous lesson navigation.
- Progress counter.
- Chapter confirmation.
- Fleck's current position.
- Rust progression.
- Saved progress migration.

A shortened roadmap label may be necessary for layout reasons.

If used, it must refer to the same official chapter and expose the full title in the chapter details.

Do not create a second independent curriculum to support shortened labels.

---

## 23. Lesson content expansion

The original 19 interactive examples were reportedly preserved during the curriculum migration.

The latest implementation also reportedly added:

- Study prompts.
- Answers.
- Official Rust Book links.
- New learning pages for all curriculum entries.

However, full interactive Python-versus-Rust comparisons are not yet complete for every new section.

This is an important pending task.

Each learning entry should eventually contain, where appropriate:

1. Official section title.
2. Plain-language explanation.
3. Python equivalent or conceptual comparison.
4. Rust example.
5. Syntax-highlighted code.
6. Expected output.
7. Explanation of differences.
8. Relevant memory visualization.
9. Common mistakes.
10. Practice exercise.
11. Answer or explanation.
12. Official Rust Book reference.
13. Open in Playground action.
14. Completion action.

Not every Rust concept has a direct Python equivalent.

For such sections, explain the conceptual difference rather than forcing an inaccurate comparison.

Project chapters may require multi-file examples or step-by-step walkthroughs.

Do not pretend a short single-file example fully covers an entire project chapter.

---

## 24. Learning progress requirements

The roadmap must accurately reflect learning completion.

Previous implementation reportedly introduced separate chapter confirmation.

Desired behaviour:

1. User completes a learning entry.
2. The completion is saved using its stable ID.
3. Chapter progress updates.
4. When all required entries are complete, the chapter becomes ready for confirmation.
5. User confirms chapter completion.
6. Chapter receives the completed/rusted state.
7. Fleck progresses to the next appropriate chapter.

Important:

- Completing one section must not automatically complete unrelated sections.
- Completing one chapter must not skip the next chapter.
- Chapter 2 must be treated as a real learning entry.
- Undoing a completed section must invalidate its chapter confirmation.
- Old completion flags must not bypass the new curriculum requirements.
- Appendix links must not affect completion.
- Refreshing the page must preserve valid progress.
- Unavailable browser storage must not crash the application.

Keep progress calculations centralized.

Avoid duplicate progress state in separate components.

---

## 25. Saved progress migration

The original 19-lesson system used different lesson groupings.

The user had completed five lessons in the original First steps section:

- Your first Rust program.
- Variables and shadowing.
- Numbers and types.
- Integer arithmetic.
- Floor division and remainder.

The latest implementation reportedly migrated these to their corresponding official Rust Book sections.

Multiple old lessons can belong to one new official section.

For example:

- Numbers and types.
- Integer arithmetic.
- Floor division and remainder.

These can belong within 3.2 Data Types.

Do not mark a complete new section solely because one small legacy example within it was completed unless that is an explicitly defined migration policy.

The previous migration reportedly mapped the five old lessons to four book sections.

Verify this mapping against the actual code.

Preserve legitimate progress where possible.

Do not migrate chapter numbers blindly.

Old chapter numbering is not reliable because the curriculum changed.

Use versioned storage or an explicit migration strategy.

Do not erase all existing progress without justification.

---

## 26. Required Chapter 1 to Chapter 2 regression test

This was the user's most important roadmap bug.

Test the following:

1. Start with a clean learning state.
2. Open Chapter 1.
3. Complete 1.1 Installation.
4. Complete 1.2 Hello, World!
5. Complete 1.3 Hello, Cargo!
6. Confirm Chapter 1.
7. Return to the roadmap.
8. Verify Chapter 1 is rusted.
9. Verify Fleck progresses to Chapter 2.
10. Verify Chapter 2 opens Programming a Guessing Game.
11. Verify Chapter 3 has not been automatically completed.
12. Refresh the application.
13. Verify the same progress remains.

Repeat with migrated progress from the original 19-lesson system.

Repeat after undoing a Chapter 1 section.

Repeat with storage unavailable.

Previous automated regression tests reportedly passed.

Browser verification remains necessary.

---

## 27. Example Library — purpose

The Example Library is a separate educational area containing practical Python-to-Rust examples.

It should allow users to explore examples without necessarily following the complete Rust Book roadmap.

The library and roadmap serve different purposes:

Roadmap:
Structured learning progression.

Example Library:
Quick reference and practical examples.

Do not merge the two into one confusing navigation system.

The library should preserve its useful functionality.

---

## 28. Latest Example Library changes

These are among the most recent local changes.

The user requested:

1. Remove the "Learn Rust through Python" heading from the Example Library.
2. Match the Example Library colours to the roadmap.
3. Align the Roadmap and Example Library navigation buttons.
4. Keep both buttons in the same position on both pages.
5. Remove Stack layout.
6. Keep Grid as the only layout.

The previous assistant reported implementing all six changes locally.

These changes were not pushed at the time of the report.

Verify them in the current local source.

---

## 29. Example Library heading removal

Remove the large redundant educational heading.

The user referred to it as:

"Learn Python through Rust"

The existing heading was previously identified as:

"Learn Rust through Python"

The intention is to remove the redundant heading from the Example Library, regardless of the exact wording in the current source.

Do not replace it with another oversized marketing headline.

Keep the interface compact and functional.

A small functional page label is acceptable if already part of the shared navigation.

Do not remove the global Learn Rust navigation item.

---

## 30. Example Library colour alignment

The user noticed that the Example Library was darker than the roadmap.

The requested change was to match the roadmap palette.

Use the same shared design tokens for:

- Page background.
- Main surface.
- Navigation surface.
- Borders.
- Text colours.
- Muted text.
- Active states.
- Hover states.

The previous implementation reportedly kept code previews slightly darker than the surrounding cards to maintain code readability.

That is an acceptable local design decision, provided the overall library no longer feels like a different theme.

Do not introduce separate hard-coded colour systems.

Check dark mode and any existing alternative themes.

---

## 31. Shared Roadmap and Example Library navigation

The user wants the Roadmap and Example Library buttons to remain in the same physical location when switching between pages.

This is important for effortless navigation.

Requirements:

- Same button order.
- Same alignment.
- Same dimensions.
- Same spacing.
- Same parent container.
- Same active-state treatment.
- Same horizontal position.
- Same vertical position.

Prefer a shared navigation component or shared parent layout.

Only the active state should change when switching pages.

Do not allow the navigation to jump because:

- One page has a larger heading.
- One page has extra padding.
- One page has a different maximum width.
- One page uses a different header height.
- One page conditionally renders additional controls.

Test navigation switching repeatedly.

Check desktop and mobile.

The user should be able to move between the two pages without having to locate the buttons again.

---

## 32. Remove Stack layout from Example Library

The library previously included a layout switcher with Grid and Stack modes.

The user explicitly requested:

"remove stack in example library too, only grid is enough"

Required implementation:

- Grid is the only supported library layout.
- Remove the Stack button.
- Remove the Grid/Stack layout switcher.
- Remove unnecessary Stack-specific rendering branches.
- Remove obsolete layout state where safe.
- Remove obsolete layout preference handling where safe.
- Preserve compatibility with old saved preferences.

If a previous saved preference specifies Stack, fall back to Grid.

Do not leave an empty layout switcher containing only one button.

Do not remove stack-memory educational content elsewhere in Oxidise.

---

## 33. Example Library features to preserve

Removing Stack should not remove:

- Search.
- Difficulty filters.
- Topic filters.
- Bookmarks.
- Existing example cards.
- Python code previews.
- Rust code previews.
- Code comparison.
- Copy functionality.
- Playground integration.
- Existing responsive behaviour.
- Relevant keyboard interactions.

The grid should remain responsive.

Suggested behaviour:

- Multiple columns on wide screens.
- Fewer columns on tablets.
- Single column on narrow mobile screens.

Use existing breakpoints where possible.

Avoid unnecessarily tall cards.

Do not truncate essential code or metadata without providing access to the full example.

---

## 34. Search requirements

The user previously requested removing the roadmap chapter search because it was unnecessary.

This does not mean removing every search field in the application.

Current distinction:

Roadmap:
No unnecessary chapter search.

Example Library:
Preserve example search.

Lesson sidebar:
Existing topic search may remain useful for navigating the expanded 80-entry curriculum.

Do not remove the lesson sidebar search without explicit approval.

---

## 35. Previous background experiment

A previous request explored an ASCII rings background using:

import { Ascii } from "@/components/ui/ascii";

<Ascii
className="min-h-[32rem]"
color="#0d1117"
colors={["#3776ab", "#ffd43b", "#ce412b", "#f74c00"]}
contrast={1.4}
fade="top"
intensity={1.5}
size={12}
variant="rings"
/>

The user wanted to test it locally before pushing.

The current implementation status of this experiment is uncertain.

Inspect the actual landing-page background.

Do not reintroduce this experiment automatically if it was rejected, reverted or superseded.

---

## 36. Collaborator changes

A collaborator added application transition states.

These changes were merged into main.

A previous assistant encountered a TypeScript navigation mismatch because the local landing page was older than the latest main branch.

Matching transition-related files were reportedly brought from main into the local project.

Local versions were reportedly backed up.

Important instructions:

- Preserve collaborator contributions.
- Do not blindly overwrite transition files.
- Do not revert merged work.
- Inspect differences before merging.
- Resolve conflicts deliberately.
- Preserve the current Example Library navigation.
- Preserve current landing-page transitions.

A previously inspected main commit was:

5d78d98cec5bde5658333a9dfd7c2b721b77df9f

This is a historical reference, not necessarily the current HEAD.

Always inspect the latest remote state.

---

## 37. Git and deployment workflow

The user generally prefers:

1. Implement changes locally.
2. Run the project.
3. Review the changes.
4. Test on desktop and mobile.
5. Obtain approval.
6. Push only after approval.

Do not automatically push changes unless explicitly requested.

Before starting:

git status
git branch --show-current
git log -5 --oneline
git diff
git diff --stat

Fetch the latest remote changes when appropriate.

Do not use destructive commands such as:

git reset --hard
git clean -fd
git checkout -- .

Do not discard uncommitted work.

If the local project has unpushed changes, preserve them.

Create a backup branch or appropriate patch before risky integration work.

Do not force-push main.

When reviewing pull requests:

- Inspect the full diff.
- Understand the intended functionality.
- Check for regressions.
- Run relevant tests.
- Verify the build.
- Verify the preview deployment where available.
- Check the production domain after deployment.
- Do not claim a PR is safe based only on a successful compilation.

The user has previously requested testing before merging.

---

## 38. Running the frontend locally

From the project root:

cd playground

Install dependencies using the project's existing package manager and lockfile.

For development, inspect package.json for the appropriate script.

A typical Vite development command is:

npm run dev

For a production build:

npm run build

For production preview:

npm run preview

The previous local preview URL was:

http://localhost:4173/#/learn

The exact port and route may differ.

Verify the actual terminal output.

Do not claim a server is running unless it has successfully started.

Do not provide a private preview URL unless the environment actually supports it.

---

## 39. Previous verification results

The following checks were reported as passing in earlier development sessions.

These are historical reports and should be rerun.

### Earlier roadmap implementation

- Production build passed.
- 19 existing lesson pages preserved.
- 23 translations checked.
- Approximately 30 Fleck animation clips checked.
- 21 chapter progression checks passed.
- Storage-unavailable handling checked.
- Undo-completion behaviour checked.
- 28 newly added Rust snippets compiled with rustc.
- Roadmap layout checked at 10 viewport sizes.
- Bottom-row spacing adjusted.
- Zero-progress state checked.
- Mid-progress Generics state checked.
- Ready-for-confirmation state checked.
- Fully restored roadmap state checked.

### Official Rust Book curriculum migration

- Production build passed.
- All 80 learning entries reportedly rendered.
- Existing examples retained.
- Chapter 1 to Chapter 2 regression test passed.
- Legacy progress migration checked.
- Mobile roadmap spacing adjusted for longer chapter titles.

### Latest Example Library update

- Production build passed.
- Automated rendering checks passed.
- Grid-only layout reportedly implemented.
- Shared navigation reportedly implemented.
- Roadmap colour matching reportedly implemented.

These results must not be represented as fresh verification in a new session without rerunning the checks.

---

## 40. Outstanding browser verification

Previous live browser verification was unsuccessful because the browser preview timed out and Edge closed during startup.

Therefore, the following require actual visual testing:

- Fleck walking animation.
- Correct left/right animation selection.
- Fleck standing on chapter rims.
- Chapter hover stability.
- Chapter click targets.
- Mobile touch interaction.
- Roadmap scrolling.
- Chapter detail panels.
- Full 21-chapter desktop layout.
- Longer official chapter titles.
- Chapter 1 to Chapter 2 progression in a real browser.
- Saved progress after refresh.
- Example Library colour consistency.
- Shared navigation button positioning.
- Grid-only library layout.
- Responsive library cards.
- Existing collaborator transitions.

Do not treat automated rendering checks as a substitute for browser testing.

If the environment cannot launch a browser, report that limitation explicitly.

---

## 41. Anti-slop skill

The user requested the following command:

npx skills use "https://github.com/miqdadbadjuber/anti-slop" --skill "antislop"

A previous assistant reported:

- Antislop version 4.1.10 was available locally.
- The local instructions matched the GitHub copy.
- The npx command failed because npm was unreachable.
- No saved mode was found.

The user then explicitly decided:

"anti slop can be done after the whole ui of the complete project is done"

Therefore:

Do not perform a complete anti-slop audit yet.

Do not delay ongoing functionality development because of anti-slop findings.

Do not redesign unfinished pages merely to satisfy an audit.

Once the complete project UI is finished, run the requested skill again.

Read its complete generated output.

Resolve supporting-file paths relative to the supporting-files directory provided by the skill.

Use the AFTER/audit workflow.

Provide numbered findings with priorities.

Obtain approval before making broad audit-driven redesigns.

---

## 42. Other design resources previously considered

The user has previously expressed interest in frontend quality tools and skills such as:

- Impeccable.
- Taste Skill.
- Vercel Agent Skills.
- Anthropic frontend guidance.
- UI UX Pro Max.
- Hallmark.
- Better React Web UI.
- Awesome Frontend Skills.

These are optional references.

Do not install every tool automatically.

Do not allow multiple design skills to override the established Oxidise identity.

The immediate priority is completing the existing product.

---

## 43. Responsive design requirements

Test at representative widths including:

320px
375px
390px
430px
768px
1024px
1280px
1440px
1920px

Important mobile requirements:

- No unintended horizontal page scrolling.
- Stable touch targets.
- Readable chapter labels.
- Accessible navigation.
- Responsive grid.
- Correct code overflow handling.
- No clipped Fleck sprite.
- No overlapping chapter nodes.
- No hover-only essential functionality.
- No inaccessible completion buttons.
- No layout jumps during navigation.

The desktop goal of fitting all 21 chapters on one screen should not compromise mobile usability.

---

## 44. Accessibility requirements

Maintain:

- Sufficient text contrast.
- Keyboard navigation.
- Visible focus indicators.
- Semantic buttons and links.
- Accessible labels.
- Appropriate alternative text.
- Stable interactive targets.
- Reduced-motion support.
- Screen-reader-friendly progress information.

Do not rely solely on rust colour to communicate completion.

Completed chapters should have another recognizable state indicator.

Do not make animation mandatory for understanding progression.

---

## 45. Error handling requirements

Oxidise should explain failures clearly.

For transpiler errors, provide:

- Error location.
- Relevant Python construct.
- Explanation.
- Reason translation failed.
- Possible Rust equivalent.
- Suggested correction.

For frontend errors, provide:

- Appropriate loading states.
- Empty states.
- Recoverable error messages.
- Retry options where meaningful.
- Non-crashing fallbacks.

Avoid generic messages such as:

"Something went wrong"

when more useful diagnostic information is available.

Do not expose sensitive credentials or internal infrastructure details.

---

## 46. Pending development priorities

### Priority 0 — Preserve existing work

- Obtain the latest local project.
- Inspect Git status.
- Identify unpushed changes.
- Compare against current main.
- Preserve collaborator transitions.
- Confirm latest roadmap and library changes exist.
- Back up work before risky modifications.

### Priority 1 — Verify curriculum consistency

- Confirm one shared curriculum.
- Verify all 21 chapters.
- Verify all 80 learning entries.
- Verify official titles and URLs.
- Verify Chapter 2 is never skipped.
- Verify correct chapter-to-section mapping.
- Verify Appendix is excluded from progression.
- Verify old progress migration.
- Verify completion and undo behaviour.

### Priority 2 — Browser-test latest UI changes

- Test roadmap visually.
- Test Fleck walking.
- Test chapter hover behaviour.
- Test mobile touch.
- Test Example Library palette.
- Test navigation alignment.
- Confirm Stack is removed.
- Confirm Grid is the only library layout.

### Priority 3 — Expand lesson content

- Complete interactive examples for new sections.
- Add accurate Python comparisons.
- Add Rust code.
- Add expected output.
- Add exercises.
- Add explanations.
- Add memory visualizations where relevant.
- Add project walkthroughs.
- Compile and test every Rust example.

### Priority 4 — Improve transpiler coverage

- Establish current supported constructs.
- Add regression tests.
- Fix semantic mismatches.
- Improve diagnostics.
- Improve idiomatic Rust output.
- Document unsupported constructs.
- Expand translation coverage.

### Priority 5 — Finish remaining product UI

- Review Playground.
- Review Learn Rust.
- Review Example Library.
- Review settings.
- Review landing page.
- Review authentication-related pages if present.
- Review transitions.
- Review mobile behaviour.

### Priority 6 — Anti-slop audit

Only after the complete project UI is finished.

### Priority 7 — Release and deployment

- Run complete tests.
- Review changes.
- Obtain user approval.
- Push approved changes.
- Verify deployment.
- Test production.
- Update documentation.

---

## 47. Required development behaviour for the new agent

Do not immediately start rewriting the application.

First understand the current implementation.

When receiving this document and the project files:

1. Read this document completely.
2. Read existing project instructions.
3. Inspect the repository.
4. Identify the current branch.
5. Identify local changes.
6. Identify remote changes.
7. Locate curriculum definitions.
8. Locate roadmap components.
9. Locate lesson components.
10. Locate Example Library components.
11. Locate shared navigation.
12. Locate Fleck assets.
13. Locate progress storage.
14. Locate existing tests.
15. Run the current build.
16. Report any discrepancies between this document and the actual code.
17. Continue from the existing implementation.

Do not assume previous assistants completed every task they described.

Verify implementation rather than relying on conversation summaries.

If files are missing, say which files are missing.

If a tool cannot access the local directory, explain that limitation.

Do not consume substantial usage attempting the same unavailable operation repeatedly.

---

## 48. User preferences

The user prefers:

- Direct implementation.
- Practical explanations.
- Local testing before pushing.
- Preserving existing designs.
- Preserving collaborator changes.
- Mockups before major visual redesigns.
- Accurate implementation rather than generic placeholders.
- Existing approved assets.
- Consistent navigation.
- Responsive interfaces.
- Detailed handover documentation.
- Honest reporting of limitations.

The user does not want:

- Unrequested complete redesigns.
- Replacing approved Fleck assets.
- Redundant headings.
- Unnecessary layout modes.
- Excessively animated rust effects.
- Unstable hover interactions.
- Inconsistent navigation positioning.
- Incorrect curriculum mapping.
- Premature anti-slop auditing.
- Unapproved Git pushes.
- Claims of testing that did not actually occur.

---

## 49. Definition of done for the latest changes

The current roadmap and Example Library update is complete only when:

- The official Rust Book curriculum is correctly represented.
- All 21 chapters are present.
- All 80 learning entries are mapped correctly.
- Chapter 2 has a dedicated learning entry.
- Chapter 1 completion advances to Chapter 2.
- The Appendix is a separate link.
- The Appendix does not affect progress.
- Existing 19 examples remain available.
- Progress survives refresh.
- Undoing completion works.
- Fleck uses the approved walking assets.
- Fleck stands on chapter rims.
- Chapter hover targets remain stable.
- Completed chapters have subtle rust states.
- The roadmap is responsive.
- The redundant Example Library heading is removed.
- Example Library colours match the roadmap.
- Both navigation buttons remain in the same positions.
- Stack layout is removed.
- Grid is the only library layout.
- Existing library functionality remains intact.
- Collaborator transitions remain intact.
- The production build passes.
- Automated regression tests pass.
- Real browser testing passes.
- Mobile testing passes.
- The user approves the result before pushing.

---

## 50. Latest known status

The most recent development reports state that the following were implemented locally:

- Official Rust Book curriculum migration.
- Shared curriculum between roadmap and Learn Rust.
- 21 chapters.
- 80 learning entries.
- Dedicated guessing-game chapter.
- Separate Appendix link.
- Legacy progress migration.
- Chapter completion regression fix.
- Updated Fleck roadmap path.
- Responsive chapter spacing.
- Example Library heading removal.
- Example Library colour matching.
- Shared Roadmap and Example Library navigation.
- Removal of Stack layout.
- Grid-only Example Library.

Reported checks:

- Production build passed.
- Automated rendering checks passed.
- Curriculum regression tests passed.

Outstanding:

- Live browser verification.
- Mobile touch verification.
- Full interactive lesson content for all new sections.
- Further transpiler coverage.
- Complete UI review.
- Final anti-slop audit.

Latest reported Git status:

Changes were implemented locally and had not been pushed.

This is a historical status report.

Check the actual repository before proceeding.

---

## 51. Immediate instruction for the next ChatGPT or Codex session

You are continuing development of Oxidise.

Do not start a new project.

Read the attached project files and this handover.

Inspect the current local implementation and compare it with the latest GitHub main branch without discarding uncommitted changes.

Confirm that the latest roadmap curriculum and Example Library updates are present.

Identify any missing or partially implemented changes.

Run the build and relevant regression tests.

Start the local preview so the user can test the application.

Do not push anything until explicitly instructed.

Do not perform the anti-slop audit until the entire project UI is complete.

Preserve the current visual identity, approved Fleck assets, existing functionality and collaborator contributions.

When reporting progress, clearly distinguish:

- Implemented and verified.
- Implemented but not visually verified.
- Partially implemented.
- Pending.
- Blocked by environment limitations.

Never claim that a feature works unless it has actually been tested or clearly identify the basis of that claim.

END OF HANDOVER
