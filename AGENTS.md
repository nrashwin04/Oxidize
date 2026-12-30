# Oxidize — project handoff

**Start here.** Read [PROGRESS.md](PROGRESS.md), starting at **Latest checkpoint**, before working on Oxidise. Continue from the current workspace. The compiler, playground and deployment already exist. The original build targets below are historical where the checkpoint records a newer decision. The current landing opens before the workspace, and Fleck the cat is the active mascot.

If Ashwin asks you to build Oxidize, inspect the workspace, preserve existing work, then implement, run and test the project. Do not stop at a plan or a static mockup. If there is an existing implementation, continue from it. Keep this file at the project root. Follow any newer instructions from Ashwin.

## Progress handoff for every chat

- After every user query in this project, update the root [PROGRESS.md](PROGRESS.md) before the final reply. For an advice-only or research-only query, record the outcome and any decision that affects future work.
- Update the checkpoint as meaningful changes are made. Record what changed, affected paths, checks actually run and their results, decisions to preserve, and anything still pending. Distinguish local, pushed, and deployed changes.
- Keep the newest checkpoint at the top, above historical notes. Keep entries concise and retain earlier context when it remains useful. Follow any newer instruction from Ashwin about which files may be edited.
- After every major UI change, update the latest UI handoff at the top of [handover.md](handover.md). Record the behavior change, verification, and what is local or deployed.

## Product

**Learn Rust by writing Python.** Ashwin knows Python and is learning Rust. The useful moment is selecting a familiar Python expression, seeing the corresponding Rust and understanding why it changed. In particular, make ownership, borrowing and memory easy to follow.

The primary experience is a browser playground. A reusable Rust engine powers both the browser and a CLI. Start with one working conversion through the whole stack, then expand the supported language. Keep explanations short, specific to the selected code and beginner-friendly.

## First working build

1. Create the Rust core and CLI. Parse real Python, infer a small set of types, emit readable Rust, and return diagnostics and mappings between the two sources.
2. Expose the same engine through WebAssembly. Build the split editor, linked highlights and Explain panel. Editing input must change output. Never return a canned translation for the example.
3. Add the Memory walkthrough and Tests panel. Integrate Oxy from the supplied assets throughout the working flow.
4. Run the tests, check desktop and mobile layouts, and deliver the runnable source, lockfiles, assets, README and exact Windows PowerShell setup commands. Report what actually runs, any missing dependencies and remaining limitations.

The suggested stack and sequencing below are implementation defaults. Preserve the product behaviour, approved visual direction and character if a technical choice needs to change.

## First example and acceptance test

Open the playground directly on **Borrowing a list**. No landing page or login is needed.

```python
def total(scores: list[int]) -> int:
    return sum(scores)

scores = [12, 18, 20]
result = total(scores)

print(result)
print(scores)
```

Target Rust for this example, allowing equivalent formatting and type annotations.

```rust
fn total(scores: &[i64]) -> i64 {
    scores.iter().sum()
}

fn main() {
    let scores = vec![12, 18, 20];
    let result = total(&scores);

    println!("{}", result);
    println!("{:?}", scores);
}
```

Expected stdout from each program

```text
50
[12, 18, 20]
```

- Select Python line 5. Highlight Rust line 7 using source spans produced by the engine. The explanation should say that `total` only reads the values, so it can borrow a slice. The caller keeps the vector and can print it afterwards.
- Change 20 to 25. Check that the Rust literal updates, the expected sum becomes 55 and the vector reflects 25. Rename the function and variables and insert blank lines. Highlights must follow the code.
- Introduce incomplete Python, then repair it. Show a location-specific diagnostic, mark stale output and recover without reloading.
- Try an unsupported construct, such as a generator with `yield`. Explain what is unsupported and where. Never silently discard a statement or display a successful conversion for a failed input.

## Interface

Recreate the feel of a compact desktop code editor in a web page. Prioritize editor space, precise alignment and legible code. Use One Dark Pro and JetBrains Mono for both editors and output, with a clean sans-serif UI. Bundle the font when permitted and provide a monospace fallback.

| Element | Direction |
| --- | --- |
| Header | Oxy icon and Oxidize wordmark on the left, Playground, Learn and Docs navigation, then settings, Share and a compact orange Run button. Only show working actions or clearly indicate unavailable features. |
| Toolbar | Example selector, Live translation status and a Link lines toggle. |
| Desktop workspace | Equal-width resizable panes. Editable `main.py` on the left, generated read-only `main.rs` with Copy on the right. Line numbers, syntax highlighting and a subtle amber highlight with an orange gutter mark on linked lines. |
| Lower panel | Resizable drawer using roughly the bottom third. Explain, Memory and Tests tabs. In Explain, put Oxy and the explanation on the left and output on the right. Include previous and next controls for mapped steps. |
| Small screens | Switch between Python and Rust with tabs and preserve cursor and scroll state. Place the explanation underneath. Test keyboard focus, touch controls and horizontal overflow on an iPhone-sized viewport. |
| Style | Slate editor `#282C34`, chrome `#21252B`, separators `#3E4451`, text `#ABB2BF`, accent `#FF9852`. Keep panels flat, with thin borders and minimal decoration. |
| Syntax | Purple `#C678DD`, blue `#61AFEF`, green `#98C379`, gold `#E5C07B`, coral `#E06C75`, cyan `#56B6C2`. |

Use the old mockups for layout if supplied. Their crab, snake or other early mascots are obsolete. The ZIP defines Oxy.

### Memory tab

Show a labelled conceptual model of the selected code. Give the user back and forward controls, a step counter, synchronized source highlights and a short sentence per step. For the example above, use three steps.

1. **Before the call** — `main` owns `scores: Vec<i64>`. Show the vector's pointer, length and capacity fields on the stack. A solid orange arrow points to a single heap buffer containing the current elements. Derive values from the example. Mark any inferred capacity as illustrative.
2. **Inside total()** — Keep the owner visible. Add the parameter `scores: &[i64]` with a data pointer and length. A dashed cyan arrow points to the same buffer. No copy occurs.
3. **After the call** — Remove the borrow, show the sum and keep the vector accessible. The vector's buffer is released when its owner is dropped, not when this read-only call returns.

Use text and distinct line styles as well as colour. Orange means owner, cyan shared borrow, purple mutable borrow, green allocation, red violation and grey dropped. For moves, show who can still use the value. A mutable borrow gives temporary exclusive access. Later, support more cases using events from analysis. Clearly label unsupported visualizations. Do not invent runtime addresses or measured memory figures.

### Tests and execution

Separate translation, compilation and execution in the UI. Show **Outputs match** only after both programs have actually run successfully for the same input and their outputs agree. Report which cases ran, errors and mismatches. Passing examples establishes agreement only for those cases.

Keep transpilation local and deterministic, with no API key or LLM required. Browser-side Wasm translation alone does not run arbitrary generated Rust. First verify trusted fixtures locally with Python and `rustc`. If live execution is unavailable, show a clearly labelled expected result for known examples, invalidate it on edits, and explain how to run the generated code locally. Provide real browser execution only with appropriate isolation, time and resource limits. Never run arbitrary submitted code directly on the host or silently send users' source to an external service.

## Suggested engineering layout

| Path | Responsibility |
| --- | --- |
| `crates/oxidize-core/` | Rust parser adapter, typed representation, supported-subset checks, use and mutation analysis, emitter, diagnostics, explanations and memory events |
| `crates/oxidize-cli/` | CLI using the shared core. Start with `oxidize main.py`, `--explain` and `--output main.rs`. |
| `crates/oxidize-wasm/` | Thin Wasm bindings exposing structured results to the web worker |
| `playground/` | React, TypeScript, Vite and Monaco Editor. Use a worker for translation, debounce edits and discard stale responses. |
| `playground/public/oxy/` | Original `Oxy.json` and `Oxy-Sprites.png` together |
| `examples/` and `tests/` | Paired programs, expected diagnostics, source span tests and output comparisons |

Evaluate a Rust Python parser such as RustPython Parser against the chosen Wasm target early. Start with annotated functions, integer literals and homogeneous integer lists, assignment, calls, `sum`, `return` and `print`. Grow into arithmetic, conditionals, loops, strings, comprehensions and other collections with tests. Document where `i64` differs from Python's arbitrary-precision integers. Check mutation and aliasing before emitting borrows. Avoid introducing copies just to silence ownership errors.

Return generated Rust, diagnostics, Python and Rust source ranges, explanatory text and optional memory events from the same analysis. Map ranges even when one statement becomes multiple lines. Convert byte offsets correctly for the editor, including Unicode. Keep native formatter dependencies outside the browser path.

## Oxy — approved character and assets

Use the supplied **Oxy-Pack.zip**. Look for the attachment by filename, including in an already extracted folder. If unavailable, continue the independent compiler and interface work and tell Ashwin which asset is missing. Never silently substitute a new character.

Oxy is the chunky 8-bit baby Minotaur with a huge blue head, yellow markings, steel horns, cyan muzzle, broad grin, short limbs, orange chest gear and blue-and-yellow living serpent tail. **Keep the goofy eyes that look in different directions.** Ashwin specifically chose them. One eye watches Python, the other watches Rust. Preserve the independent snake reactions, proportions, colours and silhouettes. Do not redraw the character, align the pupils, add permanent blacksmith clothes or replace the sprites with CSS rotations. Props already appear where appropriate.

The supplied archive was checked against this inventory.

| Archive entry | Use |
| --- | --- |
| `Oxy-Sprites.png` | Transparent 768 × 1440 PNG, 16 columns and 30 rows of 48 × 48 cells. There are 276 active frames. Unused cells are transparent. |
| `Oxy.json` | Runtime manifest. Read the `animations` object keyed by the exact IDs below. Each entry has `title`, `row`, `frameCount`, `frameDurationMs`, `loop`, `strip` and `frames`. |
| `strips/<id>.png` | 30 individual horizontal strips for integration or inspection |
| `gifs/<id>.gif` | 30 standalone animated previews |
| `Preview.html` | Offline reference viewer. Extract the archive before opening. It repeats every clip for inspection. The application should respect the manifest's loop flags. |

Use the sheet and manifest in production. Read each frame's `x`, `y`, `w` and `h` in pixels from the top left. The anchor is (24, 42) inside each cell. Keep it fixed. Draw to a 48 × 48 canvas or equivalent, disable smoothing and use integer scaling with pixelated rendering. Do not show empty trailing cells. Respect elapsed time and clean up timers when unmounted.

Use events to drive the mascot. Do not restart typing on every keystroke. Only display a busy animation if the operation lasts long enough to be visible. Do not slow down the compiler for an animation. Return to the current state after one-shots. Prioritize errors and direct interactions over idle reactions. Respect reduced-motion preferences and provide a static or hidden mascot option. Make all clips available for inspection even before their corresponding feature ships.

### Animation index

Rows are zero-based. The timings and frame counts come from the supplied manifest. Suggested triggers can evolve with the interface.

| Row | Animation ID | Frames | ms/frame | Playback | Suggested trigger |
| ---: | --- | ---: | ---: | --- | --- |
| 0 | `idle` | 8 | 140 | Loop | Ready and waiting |
| 1 | `greeting` | 8 | 110 | Once | First visit |
| 2 | `typing` | 8 | 100 | Loop | Editing Python |
| 3 | `thinking` | 8 | 140 | Loop | Analyzing types |
| 4 | `transpiling` | 12 | 110 | Loop | Generating Rust |
| 5 | `compiling` | 8 | 110 | Loop | Compiler running |
| 6 | `success` | 10 | 110 | Once | Successful test or conversion milestone |
| 7 | `syntax-error` | 8 | 120 | Once | Invalid Python |
| 8 | `compilation-error` | 10 | 120 | Once | Rust compilation failure |
| 9 | `borrow-checker-error` | 12 | 130 | Once | Borrow conflict |
| 10 | `ownership-transfer` | 10 | 140 | Once | Explain a move |
| 11 | `immutable-borrowing` | 10 | 150 | Once | Explain a shared reference |
| 12 | `mutable-borrowing` | 10 | 150 | Once | Explain an exclusive reference |
| 13 | `memory-allocation` | 8 | 130 | Once | Create a heap buffer |
| 14 | `memory-deallocation` | 8 | 130 | Once | Drop the owner |
| 15 | `teaching` | 8 | 140 | Loop | Explain tab walkthrough |
| 16 | `inspecting-memory` | 8 | 130 | Loop | Inspect a memory step |
| 17 | `bug-hunting` | 12 | 110 | Once | Investigate a test mismatch |
| 18 | `warning` | 8 | 120 | Once | Nonfatal diagnostic |
| 19 | `running-code` | 8 | 90 | Loop | Execute a program |
| 20 | `benchmarking` | 10 | 120 | Loop | Real benchmark in progress |
| 21 | `confused` | 8 | 140 | Loop | Unsupported or ambiguous construct |
| 22 | `frustrated` | 10 | 130 | Once | Repeated failure, used sparingly |
| 23 | `laughing` | 8 | 110 | Loop | Playful interaction |
| 24 | `click-reaction` | 8 | 110 | Once | Click or tap Oxy |
| 25 | `dragging` | 8 | 110 | Loop | Drag Oxy if enabled |
| 26 | `landing` | 6 | 100 | Once | Release after dragging |
| 27 | `sleeping` | 10 | 160 | Loop | Extended inactivity |
| 28 | `waking-up` | 10 | 130 | Once | Resume after sleeping |
| 29 | `easter-egg` | 16 | 120 | Once | Hidden interaction |

## Verification and delivery

- Run Rust formatting, checks and tests. Compile supported fixtures with `rustc` and compare outputs with Python where available. Check invalid input and unsupported operations separately.
- Build the Wasm package and production frontend. Verify live edits, linked highlighting, copying Rust, all three panels, and the three borrowing steps. Verify error recovery and stale-output handling.
- Check all 30 clip IDs against the manifest. Ensure the last frame of each animation is reachable, one-shots finish and idle resumes. Test at normal and reduced motion settings.
- Include setup instructions for a fresh Windows machine. State any commands you could not run. Explain important Rust decisions simply so Ashwin can learn from the implementation.
- Provide a runnable project archive or work in the repository Ashwin specifies. Keep deployment, external sharing and repository pushes separate unless requested.

## Later milestones

Expand the supported Python subset and add guided exercises, editable Rust challenges, local file conversion, watch mode, real benchmarking and shareable examples. A VS Code extension can later consume the same engine for inline explanations, live preview and linked selection. Consider an LSP for other editors once the core is stable. Optional AI tutoring can be explored separately. Keep the first build focused on the working translation and learning loop.
