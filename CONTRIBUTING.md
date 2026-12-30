# Contributing to Oxidise

Thanks for your interest! Oxidise is an early-stage project, and contributions from Python and Rust learners are welcome.

1. Check or open an issue describing the change; discuss major design changes first.
2. Fork the repository and create a focused branch.
3. Add a minimal Python example and regression tests for compiler changes.
4. Run `cargo fmt --all --check`, `cargo test --locked --workspace`, and `npm --prefix playground run build`.
5. Open a pull request explaining the change, limitations, and test results.

Good first contributions: documentation, small reproducible translation bugs, test cases for currently supported language constructs, accessibility and learning explanations.

Keep generated Rust deterministic and idiomatic; unsupported Python must produce an explicit diagnostic. Do not commit secrets, generated build output, dependencies or private data.
