# /tools/needle-lab

The standalone needle estimator harness: takes a gauge video and a reference pressure log, aligns on the electronic slate, runs the estimator over every frame, and emits the full error distribution (median, 95th, 99th, max, histogram) plus confidence-vs-error. Built before the estimator so every change is measured, not eyeballed. This tool's output is the milestone M1 evidence and sets `needle_confidence_threshold` (ADR-002).
