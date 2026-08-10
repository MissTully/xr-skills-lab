# ADR-005: Pressure-indexed audio with scheduled beat playback

**Status:** Accepted · **Date:** 2026-08-10

**This is the most important record for any future contributor**, because it is the design most likely to be innocently undone by someone optimising.

## Context

The learner controls deflation. A case recording played as a continuous file along a timeline gives a slow deflator sounds that end too early and a fast deflator sounds that continue after the cuff is empty. Both learn a false association — the exact opposite of the product's purpose.

## Decision

1. **Audio is indexed by pressure, not by time.** At annotation time each case is broken into individual Korotkoff beats, each tagged with the cuff pressure at which it occurred. At runtime the engine reassembles them against the pressure the learner is actually producing.
2. **A beat plays only when the cardiac clock and the audibility rule both agree.** The clock (driven by the case's real rhythm interval sequence) says when a heartbeat occurs; the pressure state says whether it is audible. Neither drives playback alone.
3. **Playback is scheduled against the audio hardware clock with a small lookahead, never triggered on demand.** Triggering adds event-loop jitter to every beat; scheduling spends a fixed, deliberate slice of the ~120 ms synchrony budget instead.

## Alternatives considered

- **Play the continuous recording:** see context. Simpler, and wrong in a way that harms learning.
- **Trigger playback at decision time:** audible glitching and jitter; rejected.

## Consequences

Cases need beat libraries, rhythm interval sequences and audibility profiles produced by the annotator (pipeline stage P6). The payoff: the auscultatory gap is just a silent band in a profile — the case that teaches D4 needs no new engine behaviour, only a correctly annotated case.
