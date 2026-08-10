# Manual Blood Pressure Trainer

**Encountive** · An AI-tutored trainer that teaches auscultatory blood pressure measurement on real equipment: a camera reads the real aneroid gauge, real recorded Korotkoff sounds play at the pressures the learner actually produces, and a deterministic scorer turns each attempt into defensible evidence of competence.

This repository was initialised per **BLD-MBPT-001 Phase 0** (repository, toolchain, boundary check, configuration) on 2026-08-10. The previous prototype it replaced is preserved in git history.

## The one-paragraph version

The learner performs a real measurement on a partner. A camera converts the aneroid needle angle to pressure 30–60×/second. That pressure feeds an auscultation engine holding individual Korotkoff beats from a real patient, each tagged with the pressure at which it occurred — a beat plays only when the cardiac clock and the audibility rule both agree. The learner marks systolic and diastolic by voice (timestamped at onset, not recognition). Everything lands in an immutable attempt record; a pure scorer produces findings tied to objectives; a trend engine reads across attempts what no single attempt can show.

## Getting started

```bash
npm ci
npm run ci        # typecheck + core boundary check + tests
```

The core test suite runs in well under a second. Keep it that way.

## Structure

Ports-and-adapters with a pure core (ARC-MBPT-001). Dependencies point inward; the rule is enforced by `npm run boundary-check` on every commit, not by review.

```
/core            pure logic: model, engine, scoring, trends, config loader — imports nothing outward
/perception      interfaces declared by the core, implemented per platform (gauge, spatial)
/app             the progressive web application (activity runner, screens, reports)
/shell           thin native wrapper, added after milestone M5
/content         versioned data: threshold config, activity definitions, feedback templates
/cases           clinical case packages — never without a capture protocol record
/tools           needle-lab, crosswalk-check, boundary-check — never shipped to a learner
/tests/golden    hand-derived expected scores, run on every commit
/docs            the document set, ADRs, and the open decisions list
```

Every directory has a README stating what belongs there and what does not.

## The documents

Read in this order if joining: **ARC** (shape) → **UXS** (feel) → **SDD** (detail) → **BLD** (sequence). See `docs/README-document-set.md` for the authority order.

| Document | Answers |
| --- | --- |
| `docs/INSTR-MBPT-001-project-instructions.md` | The working agreement: vocabulary, invariants, contracts, open decisions |
| `docs/ARC-MBPT-001-architecture-design.md` | Shape, layers, technology choices, and why alternatives were rejected |
| `docs/SDD-MBPT-001-software-design.md` | What exactly gets built and what each piece guarantees |
| `docs/UXS-MBPT-001-user-experience-summary.md` | Who uses it, in what conditions, and the screen principles |
| `docs/BLD-MBPT-001-build-plan.md` | What happens in what order, and what to do if the first gate fails |
| `docs/OPEN-DECISIONS.md` | The live list of decisions that block work — **all currently open** |
| `docs/adr/` | Architecture decision records (001, 003, 004, 005 accepted; 002, 006 open) |

## What happens next (BLD-MBPT-001 §12, the first ten working days)

Phase 0 engineering setup (days 2–5) is done in this repository: structure, toolchain, one passing core test, the boundary check verified against a deliberate violation, CI, and the schema-validated configuration with `cuff_bladder_fit_standard` left explicitly unset so nothing can silently guess it.

What remains is mostly **not engineering**: the decision session for `docs/OPEN-DECISIONS.md`, starting the site permission conversation, and ordering the reference pressure sensor and mount — the items with lead times. Then days 6–10: the reference capture setup, the validation corpus, and the needle laboratory harness, built **before** the estimator so every estimator change is measured rather than eyeballed.

**The needle estimator is built first, standalone, before any application exists.** It is the decisive technical gate (milestone M1: within 2 mmHg on 95% of frames across three gauges and three lighting conditions), the content annotation tool, and the capture rig validator. There is no outcome in which building it first is wrong.

## Invariants

Twelve non-negotiables live in INSTR-MBPT-001 §2. The ones this repository already enforces structurally: scoring is deterministic (pure core + boundary check), thresholds live in configuration never code (schema-validated, refuses to load rather than defaulting), and the core imports nothing outward. The golden set (Phase 2) makes the rest enforceable in CI.
