# <img src="playground/public/fleck/Fleck-Original-32px.png" width="32" height="32" alt=""> Oxidise

**[Open the playground](https://oxidise.dev/)** · [Guided tour](docs/playground.md) · [Windows setup](#fresh-windows-setup) · [CLI](#cli) · [Contributing](CONTRIBUTING.md)

Learn Rust by writing Python. The browser playground and the CLI share one RustPython-based translation engine. Supported programs generate standalone Rust source using the standard library. No Python interpreter, bridge, API key or backend service is needed to run the compiled Rust executable.

[![Python line 5 calls total(scores). Rust line 7 borrows the vector with total(&scores).](docs/playground.png)](https://oxidise.dev/#/learn/borrowing)

## Start locally

From PowerShell, run

```powershell
npm.cmd --prefix playground run dev -- --host 127.0.0.1
```

Open the Local URL printed by Vite, normally http://127.0.0.1:5173/. Leave the terminal open. Ctrl+C stops it. Running dev rebuilds the WebAssembly file. After Rust edits, restart dev or run `npm.cmd --prefix playground run wasm` and refresh.

## Fresh Windows setup

Use 64-bit Windows with winget. Skip tools you already have. The MSVC C++ workload includes a linker and Windows SDK for Rust.

```powershell
winget install --exact --id Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
winget install --exact --id Rustlang.Rustup
winget install --exact --id OpenJS.NodeJS.LTS
winget install --exact --id Python.Python.3.12
```

Open a fresh PowerShell in the project root. Use stable Rust and a recent Node LTS (22.12 or newer).

```powershell
rustup default stable
rustup component add rustfmt clippy
rustup target add wasm32-unknown-unknown wasm32-wasip1
cargo build --locked --workspace
npm.cmd --prefix playground ci
npm.cmd --prefix playground run dev -- --host 127.0.0.1
```

A host Python installation is only required for the offline fixture suite. If the Windows Store launcher shadows Python, point the fixture runner to your installed interpreter.

```powershell
$env:PYTHON = py -3.12 -c "import sys; print(sys.executable)"
```

## Try the playground

Follow [Borrowing a list](docs/playground.md) to trace a Python call through the Rust editor and Memory diagram, then test an edit.

- On a fresh tab, start with Borrowing a list. Select **My draft** to start a separate Python file or resume a draft. Live translation uses a browser worker. Toggle Error Lens for inline diagnostics. A missing colon or closing bracket gets a one-click insertion when the repaired program parses. Ctrl + . applies the suggested edit, Ctrl + Z undoes it.
- Open **Learn Rust** for 19 topics with paired programs, practice questions and Rust Book links. Use **Open in editor** for an editable version, then select **Tests** to see recorded runs. Browser Back and **Back to editor** preserve the current editor. Desktop has search and phones have a topic selector. Select Python line 5 in **Borrowing a list**. Rust line 7 borrows the vector. The slice carries a pointer and length, so the function can read the scores without taking ownership. Change 20 to 25 to see the predicted sum change from 50 to 55.
- Open Memory and step through the owner, temporary borrow and return. Capacity is illustrative. The diagrams cover direct integer vector moves and assigned function calls in straight-line code. Complex control flow, large lists and other data types have no diagram.
- Pick **Mixed lists**. `range(len(details))` produces indices. `details[i]` reads the corresponding value. A generated enum keeps the different scalar types in one vector.
- Click or drag Fleck, then release to see the landing. Settings includes a preview of all 30 clips and static or hidden modes. Device reduced motion is respected.
- Use **Open .py** or paste source. Copy or download `main.rs` from the Rust pane. Share copies Python to your clipboard. The latest draft and lesson edits use separate session storage keys. Lesson completion is stored locally. New and Open ask before replacing a draft.
- **Run** or Ctrl+Enter compiles and executes the current translation. Enter values in the Output tab, one per line, for programs using input(). Both programs receive the same standard input. The explanation preview is a prediction. Only successful runs for the same sources with identical stdout report a match.
- Download main.rs or a Cargo ZIP using the Rust toolbar. Unzip the project, review src/main.rs, then run `cargo check` and `cargo run` from the folder containing Cargo.toml.

## Browser execution

Run sends Python to the same site's /api/compile endpoint. The server uses the CLI to regenerate Rust and invokes rustc with a fixed wasm32-wasip1 target and fixed arguments. It accepts no raw Rust, compiler options or filenames from the client. The browser verifies the Rust source digest against the visible pane. No submitted program runs natively on the server. Temporary files are removed after compilation.

Python 3.12 and generated Rust execute in separate disposable Web Workers with WASI stdin, stdout and stderr. There are no preopened directories. Each guest has a 64 MiB linear memory maximum, a five-second timeout and 64 KiB combined stdout and stderr. The initial Python runtime download is about 26 MB. Program input is provided before execution. The browser runtime is the pinned @antonz/python-wasi package with its memory limit set by scripts/wasm.mjs. Its license and notice are copied to public at build time.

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
if (-not $env:PYTHON) {
    $env:PYTHON = (Get-Command python.exe).Source
}
& $env:PYTHON --version
node tests/verify.mjs
& $env:PYTHON tests/differential.py
npm.cmd --prefix playground run build
npm.cmd --prefix playground run test:offline
npm.cmd --prefix playground test
```

The offline checks use the built Wasm module, compiler middleware and WASI worker code without opening a network port. They also check the Fleck manifest and render lesson markup with browser-only dependencies stubbed. Playwright remains necessary for interactions and layout. The additional differential runner uses deterministic fixtures, including 64 signed division and modulo cases. The fixture runner checks source digests before it runs the reviewed files from `examples/`, invokes the CLI, compiles with rustc and compares stdout with Python and the prediction. It refreshes `playground/src/verified.json`. No browser request can trigger the fixture script. Playwright starts an isolated local preview on port 4173 and uses Edge. With Edge unavailable, run the following from the project root.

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
- `playground/src/engine` debounces requests and discards outdated replies. React views consume structured results. Monaco, Fleck, Memory and Tests have separate modules.
- `playground/public/fleck` holds the supplied manifest and original sprite sheet. Fonts are bundled from the Fontsource packages. The Vite build separates the large Monaco dependency for browser caching.
- `crates/oxidize-core/tests`, `tests/verify.mjs` and `playground/spec` cover compiler behavior, real local program pairs and browser interactions.
