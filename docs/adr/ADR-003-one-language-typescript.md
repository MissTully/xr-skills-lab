# ADR-003: One language across the whole system — TypeScript

**Status:** Accepted · **Date:** 2026-08-10

## Context

The core must run in three places: a phone browser during a live attempt, a test harness on a laptop, and server-side for batch scoring and content validation. The team is small and newer to building software of this kind (driver D8), so one set of tooling and one mental model matter more than any per-component optimum.

## Decision

TypeScript everywhere: core, adapters, application, tools. Exactly one mainstream language runs natively in all three environments without a compilation bridge, and the type system makes the attempt record contract enforceable at build time: a missing `scaffold_state` is a build failure, not a mastery rule silently evaluating `undefined` (invariant I-4 is a type, not a hope).

## Alternatives considered

- **Python core + TypeScript application:** requires a Python-to-WebAssembly bridge to run in the browser; doubles tooling for one person.
- **Rust core to WebAssembly:** attractive for the estimator's inner loop, rejected for release 1 on learning curve; the performance is not needed because pressure computation is not the binding constraint. Revisit only if profiling shows the estimator is the bottleneck — the port boundary makes that a contained swap.
- **Swift/Kotlin native:** rejected with ADR-001.

## Consequences

One test runner (vitest), one package manager (npm), one schema library (zod — the single dependency the core is permitted, so one definition yields both compile-time types and runtime validation). The boundary check enforces that nothing else ever enters the core.
