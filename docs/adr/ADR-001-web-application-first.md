# ADR-001: Web application first, native shell second

**Status:** Accepted · **Date:** 2026-08-10

## Context

The product must reach every learner on the phone already in their pocket, on both major mobile platforms, and later run on glasses without a rebuild (driver D2, PPP-MBPT-004 §5.1–5.2). The pilot must be startable without store approval, in a room with unreliable connectivity.

## Decision

Build an installable, offline-capable progressive web application using the standard browser camera and audio interfaces. Add a thin native shell afterwards — after the core loop is proven at milestone M5 — for store distribution and deeper camera access. One codebase.

## Alternatives considered

- **Native applications (Swift and Kotlin):** excludes one platform's learners on day one, doubles the codebase, and forces a rewrite to recover reach.
- **Cross-platform native framework:** solves two platforms but not glasses, adds a heavy dependency exactly where precise camera and audio control is needed, and loses the "runs in a browser, no installation" property that makes a pilot easy to start.

## Consequences

Slightly less camera control and less controllable audio output latency than native — both recoverable through the shell later. The reverse mistake is not recoverable without a rewrite. If milestone M1 accuracy or the M5 synchrony budget cannot be met in a browser but could natively, the shell moves from a later convenience to a release 1 requirement (ARC-MBPT-001 §11).
