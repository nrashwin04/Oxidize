            # Contributing to Oxidize

Thanks for your interest! Oxidize is an early-stage project, and contributions from Python and Rust learners are welcome.

1. Check or open an issue describing the change; discuss major design changes first.
2. Fork the repository and create a focused branch.
3. Add a minimal Python example and regression tests for compiler changes.
4. Run `cargo fmt --all --check`, `cargo test --locked --workspace`, and `npm --prefix playground run build`.
5. Open a pull request explaining the change, limitations, and test results.

## Good first contributions

| Area | A small change you can verify |
| --- | --- |
| Documentation | Follow the [playground tour](docs/playground.md) in a fresh tab. Fix a confusing step and check the instructions against the current controls. |
| Translation | Reduce a bug to the smallest Python program that reproduces it. Include the generated Rust or diagnostic and the result you expected. |
| Tests | Add a boundary case for a [supported construct](README.md#what-translates) in [the core tests](crates/oxidize-core/tests/). |
| Accessibility | Try the editor with the keyboard alone. Include the key sequence and where focus went in your issue. |
| Explanations | Pick one linked statement and explain what the caller can still do with its value. |

For documentation changes, preview the Markdown on your branch and follow every changed link. When refreshing the [screenshots](docs/playground.md), use the bundled lesson in a fresh session, wait for the fonts and translation to load, and capture only the playground. Check that the images have descriptive alt text. The [browser tests](playground/spec/app.spec.ts) show how to reach both views.

Keep generated Rust deterministic and idiomatic; unsupported Python must produce an explicit diagnostic. Do not commit secrets, generated build output, dependencies or private data.
