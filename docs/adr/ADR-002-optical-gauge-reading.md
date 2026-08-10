# ADR-002: Optical gauge reading

**Status:** Open — complete at milestone M1 · **Date opened:** 2026-08-10

## Context

The closed loop depends on reading a real aneroid dial from a camera at 30–60 frames per second. At a correct deflation rate, 100 ms of latency is roughly 0.25 mmHg — an order of magnitude inside the 4 mmHg scoring tolerance — so pressure accuracy is not the binding constraint; perceived audiovisual synchrony (~120 ms budget) is (INSTR-MBPT-001 §6.4).

## Decision (partial, pending M1 evidence)

Classical computer vision, hand-written, in a worker thread: radial sampling around the dial centre, angular peak location, sub-bin centroid, angle unwrapping, filtering, two-point calibration (zero + the printed 200 mark). No trained model, no heavyweight vision library for release 1 (ARC-MBPT-001 §4.4).

## To be completed at milestone M1

- The measured error distribution across three gauge models and three lighting conditions (median, 95th, 99th, max).
- The chosen `needle_confidence_threshold`, set from the confidence-vs-error plot produced by /tools/needle-lab, with reasoning.
- The answer to [DECISION-2]: does a two-point linear angle-to-pressure map hold across the full range on real gauges?

## Alternatives considered

A trained model needs a labelled corpus that does not exist, fails confidently (the worst behaviour under invariant I-9), and costs weeks. It remains the fallback if M1 fails; the port boundary makes the swap contained.
