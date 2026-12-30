# Oxidise

**Learn Rust visually by writing Python.** Start with code you know. Select a Python line to see the Rust it generates, then follow the same values through memory as Rust borrows, moves or changes them.

**[Open Oxidise](https://oxidise.dev/index.html)**

## See both languages side by side

Edit Python on the left and watch Rust update on the right. Select a statement in either pane to highlight its counterpart. In **Explain**, Fleck the cat walks you through the change using the names in your code.

![Python line 5 and Rust line 7 highlighted together, with Fleck explaining the borrowed slice.](docs/linked-code.png)

## Follow a borrow through memory

Why can you still print `scores` after calling `total(scores)`? Open **Borrowing a list** in the Example Library and choose **Open in editor**. Select **Memory** and step through the call.

1. **Before the call**, `main` owns the vector containing `12`, `18` and `20`.
2. **Inside the call**, `total(&scores)` lends the function a read-only slice. Both arrows point to the same heap buffer. No elements are copied.
3. **After the call**, the borrow ends. The sum is `50`, and `main` still owns the vector.

![The owner and borrowed slice point to the same three elements in the Memory panel.](docs/shared-borrow.png)

Change `20` to `25` and check **Output**. The predicted sum changes to `55`. Run Oxidise locally to compile the Rust and compare both programs’ actual output for the same input.

## Learn at your own pace

- **Rust Book roadmap** — Work through 21 chapters and 80 sections. Confirm each chapter to move Fleck along the trail and see the iron path turn to rust.
- **Example Library** — Browse 23 paired programs by topic and difficulty. Bookmark examples, compare the code or open a copy in the editor while keeping your own draft.
- **Error Lens** — See syntax errors and unsupported Python on the line that needs attention. Apply suggested repairs for common mistakes such as missing brackets.
- **Your own programs** — Open a Python file, copy the generated Rust or download a Cargo project. Translation runs in your browser without an API key.
- **Desktop and mobile** — Use side-by-side editors on a larger screen or switch between files on your phone. The pixel moon and sun switch between dark and light modes.

![Fleck at the first stop on the 21-chapter roadmap, from Getting Started to the final web server project.](docs/roadmap.png)

Progress and preferences stay in your browser. Shared playground URLs contain readable Python source, so leave out secrets and private code.

<details>
<summary>Local setup, CLI usage and supported Python</summary>

## Start locally

The browser and CLI share one RustPython-based translation engine. The browser uses WebAssembly for translation. Supported programs generate standalone Rust using the standard library. No API key is required.

With Rust, Node.js 22.12 or newer and Git installed, run these commands in PowerShell. For a new machine, see Fresh Windows setup below.

```powershell
git clone https://github.com/nrashwin04/oxidise.git
Set-Location oxidise
rustup target add wasm32-unknown-unknown wasm32-wasip1
npm.cmd --prefix playground ci
npm.cmd --prefix playground run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite, usually `127.0.0.1:5173`. After editing the Rust engine, restart the server to rebuild the WebAssembly module.

## Fresh Windows setup

Use 64-bit Windows with winget. Skip tools you already have. The MSVC C++ workload includes a linker and Windows SDK for Rust.

```powershell
winget install --exact --id Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
winget install --exact --id Git.Git
winget install --exact --id Rustlang.Rustup
winget install --exact --id OpenJS.NodeJS.LTS
winget install --exact --id Python.Python.3.12
```

Open a fresh PowerShell, clone this repository and enter its root directory. Use stable Rust and a recent Node LTS (22.12 or newer).

```powershell
rustup default stable
rustup component add rustfmt clippy
rustup target add wasm32-unknown-unknown wasm32-wasip1
cargo build --locked --workspace
npm.cmd --prefix playground ci
npm.cmd --prefix playground run dev -- --host 127.0.0.1
```

## Browser execution

On localhost, **Run** (Ctrl+Enter) sends Python to the same site's /api/compile endpoint. The server uses the CLI to regenerate Rust and invokes rustc with a fixed wasm32-wasip1 target and fixed arguments. It accepts no raw Rust, compiler options or filenames from the client. The browser verifies the Rust source digest against the visible pane. No submitted program runs natively on the server. Temporary files are removed after compilation.

Python 3.12 and generated Rust execute in separate disposable Web Workers with WASI stdin, stdout and stderr. There are no preopened directories. Each guest has a 64 MiB linear memory maximum, a five-second timeout and 64 KiB combined stdout and stderr. The initial Python runtime download is about 26 MB. Enter requested input in the Output tab. Oxidise reports a match only when both programs run successfully on the same input and produce identical output. The browser runtime is the pinned @antonz/python-wasi package with its memory limit set by scripts/wasm.mjs. Its license and notice are copied to public at build time.

The GitHub Pages preview supports browser-side translation, explanations, saved test results and Rust export. Its Run options panel provides local compilation instructions. Use the Vite dev or preview server on localhost for live browser execution. A public execution service requires isolation, HTTPS, request limits and process, CPU and memory quotas. The development middleware limits concurrent compiles and wall time but does not isolate the compiler at the OS level.

## CLI

From the project root, use a trusted example.

```powershell
cargo run --locked -p oxidize -- examples/borrowing.py --explain --output main.rs
Get-Content main.rs
rustc --edition=2021 main.rs -o demo.exe
.\demo.exe
cargo run --locked -p oxidize -- examples/details.py --json
```

Omit `--output` to print the Rust source. Explanations and failures go to stderr. JSON includes the generated code, diagnostics, 1-based UTF-16 editor spans, explanations, optional memory events and prediction. A failed conversion exits nonzero and leaves the destination alone. Review source before compiling or running it.

## What translates

| Area | Supported subset |
| --- | --- |
| Scalars | Signed i64, finite f64, booleans, Unicode text, simple f-strings, repetition, concatenation and scalar shadowing at top level |
| Expressions | Arithmetic, integer floor division and modulo, integer powers with nonnegative u32 exponents, integer bitwise AND, OR, XOR and complement, boolean arithmetic, chained numeric comparisons and mixed integer/float comparisons |
| Conditions | Scalar and collection truth tests, lazy boolean evaluation, same-type scalar operand returns for and/or, scalar conditional expressions, membership in integer lists, strings and typed dictionaries |
| Bindings | Assignment, annotations, augmented numeric updates, swaps and parallel assignment to distinct numeric or boolean names |
| Collections | Integer vectors, mixed scalar lists, negative indices, stepped slices of lists and Unicode text, integer append, indexed writes, concatenation, len, sum and one-generator integer comprehensions with multiple filters |
| Dictionaries | Literal string keys, typed HashMap for homogeneous scalar values, ordered display, last duplicate wins, enum-backed mixed entries and lookup |
| Control flow | if / elif / else, while, for over lists or ranges with up to three arguments, break, continue and loop else |
| Functions | Positional parameters, local control flow, final scalar return and an optional early numeric/boolean return. Scalar calls to previously defined numeric/boolean functions and bounded prediction of recursion. Unannotated parameters default to int. A single literal append before return uses an exclusive borrow. |
| I/O | Top-level print, basic input with literal prompts, int(text) |

Memory diagrams cover supported straight-line integer vector moves and function calls. Capacity is illustrative. Complex control flow, large collections and other data types may have no diagram.

The syntax target is a subset of Python 3.12 as parsed by RustPython Parser 0.4. Native comparisons here used CPython 3.11.18. The browser guest uses Python 3.12. The CLI and crate names remain oxidize for compatibility.

Straight-line aliases for integer lists resolve to one Rust vector owner. Rebinding an alias, conditional moves and mutation during iteration are rejected. Existing integer loop targets survive empty loops. New targets are available after a loop only when a first integer value is established from a literal range or list. Other branch locals stay scoped to their Rust block.

Unsupported areas include modules, generators, decorators, classes, exceptions, nested collections, unrestricted aliasing, map mutation, keyword arguments, arbitrary recursion signatures and complex formatting. Diagnostics include error severity, a UTF-16 location, a message and a code. OX001 covers syntax, OX002 size limits, OX100 unsupported forms, OX110 imports, OX111 classes, OX112 exception handling, OX200 type requirements, OX201 unknown names and OX300 ownership conflicts.

Python integers have arbitrary precision. Rust i64 arithmetic can overflow. Division by a computed zero, out-of-range indexing, missing keys, floating-point formatting, and escaping or representation of unusual strings can differ from Python. A successful translation alone gives no compilation or execution guarantee. Prediction is limited by work and output budgets. Passing fixtures establish agreement for those inputs only.

## Verification

```powershell
cargo fmt --all --check
cargo check --locked --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --locked --workspace
$env:PYTHON = (Get-Command python.exe).Source
& $env:PYTHON --version
node tests/verify.mjs
& $env:PYTHON tests/differential.py
npm.cmd --prefix playground run build
npm.cmd --prefix playground run test:offline
Push-Location playground
node scripts/test-map.mjs
npm.cmd test
Pop-Location
```

The offline checks use the built Wasm module, compiler middleware and WASI worker code without opening a network port. They also check the Fleck manifest and render lesson markup with browser-only dependencies stubbed. Playwright remains necessary for interactions and layout. The additional differential runner uses deterministic fixtures, including 64 signed division and modulo cases. The fixture runner checks source digests before it runs the reviewed files from `examples/`, invokes the CLI, compiles with rustc and compares stdout with Python and the prediction. It refreshes `playground/src/verified.json`. No browser request can trigger the fixture script. Playwright starts an isolated local preview on port 4173 and uses Edge. If the port is busy, set `$env:OX_TEST_PORT = "4287"` first. With Edge unavailable, run the following from the project root.

```powershell
Push-Location playground
npx.cmd playwright install chromium
$env:OX_BROWSER = 'chromium'
npm.cmd test
Pop-Location
```

## Project layout

- `crates/oxidize-core` parses Python, checks types and ownership, builds a typed representation, emits Rust, and computes teaching data. Statement, expression, control-flow and function checks live in separate modules. The prediction pass is independent of rendering.
- `crates/oxidize-cli` handles local files and terminal output. `crates/oxidize-wasm` provides a synchronous buffer interface for a dedicated browser worker.
- `playground/src/engine` debounces requests and discards outdated replies. React views consume structured results. Monaco, Fleck, Memory and Output have separate modules.
- `playground/public/fleck` holds the manifest and runtime sprite sheets. The original sheet in `playground/scripts/assets` is the input to `pack-fleck.mjs`. Fonts are bundled from the Fontsource packages. The Vite build separates the large Monaco dependency for browser caching.
- `crates/oxidize-core/tests`, `tests/verify.mjs` and `playground/spec` cover compiler behavior, real local program pairs and browser interactions.

</details>
