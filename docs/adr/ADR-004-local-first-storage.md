# ADR-004: Local-first storage with export, no server dependency in release 1

**Status:** Accepted · **Date:** 2026-08-10

## Context

The classroom has bad connectivity and no attempt may be lost (driver D4). An attempt record is a learner performance that cannot be recreated. The pilot must run in a room with no network.

## Decision

Attempt records, case packages, configuration and activity definitions are stored locally on the device, in the browser's own database. Export as a file. The attempt store is append-only with no update method in its interface: records are validated on write, sealed at `ended_at`, and corrections are new records referencing the original. No server exists that the product depends on to function.

## Alternatives considered

- **Server-first with local cache:** loses attempts on exactly the day the network is bad, which is the day it matters.
- **Building identity + sync before the pilot:** spends effort on the wrong risk before the core loop is proven.

## Consequences

A learner's history lives on their device; changing devices loses it unless exported. Accepted deliberately for the pilot. The moment a partner institution asks for cohort reporting, synchronisation becomes a named post-pilot addition — the core already runs server-side by construction, so nothing structural changes. Mastery state is a rebuildable cache over attempt records, never the only copy of any fact.
