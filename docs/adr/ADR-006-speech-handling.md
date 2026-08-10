# ADR-006: Speech handling — onset detection separated from transcription

**Status:** Open — complete at [DECISION-3] · **Date opened:** 2026-08-10

## Context

Both of the learner's hands are on the equipment, so marking is by voice (invariant I-7). If the mark timestamp came from a speech recogniser's completion callback it would carry the recogniser's latency — and its latency variance — straight into the learner's score.

## Decision (partial)

Two separate mechanisms. A cheap on-device audio onset detector supplies the mark timestamp: **timestamped at voice onset, not at recognition** — deterministic, local, near-free. A speech recogniser separately supplies transcripts for spoken judgement responses, which are stored in the attempt record; scoring then runs deterministically over the stored transcript (expected response sets), so the non-determinism lives at capture time in the perception layer, honestly labelled, never in the scoring path.

## To be completed at [DECISION-3]

The product must work offline; common browser speech recognition is not offline and may send audio off device — a privacy and scope question, not only an engineering one. Candidates, in order of preference (ARC-MBPT-001 §4.6):

1. An on-device speech model (costs app size and cold start; keeps privacy clean).
2. A deferred transcription queue (breaks immediate feedback in Practice activities).
3. A structured input fallback offline (weakens the objective: recognising an option is easier than producing one).

**Owner:** Melissa Tully with the software engineer. Needed before Domain E activities are built.
