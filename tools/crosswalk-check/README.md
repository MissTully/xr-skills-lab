# /tools/crosswalk-check

The five coverage checks from INSTR-MBPT-001 §5.7, the evidence contract check (every `evidence_captured` field exists in the attempt record schema), and exit condition compilability (rule R-4). Runs in continuous integration on every content change. Required state: 0 uncovered, 0 taught-never-scored, 0 scored-without-practice, exactly 5 release-2 objectives, 34 fully served in release 1.
