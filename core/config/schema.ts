import { z } from "zod";

// One definition produces both the compile-time type and the runtime
// validation (ARC-MBPT-001 §4.9): the attempt record and configuration
// must never have two definitions that can drift.

const band = (unit: string) =>
  z
    .object({ min: z.number(), max: z.number() })
    .strict()
    .refine((b) => b.min < b.max, {
      message: `band min must be below max (${unit})`,
    });

// `cuff_bladder_fit_standard` is DECISION REQUIRED (INSTR-MBPT-001 §11.2).
// It is representable as null so the file loads, but anything that depends
// on it must go through requireCuffBladderFitStandard(), which throws.
export const cuffBladderFitStandard = z.enum([
  "current_professional_statement",
  "legacy_proportional_40_80",
]);

export const configSchema = z
  .object({
    version: z.string().min(1),
    marking_tolerance_mmhg: z.number().positive(),
    deflation_rate_band_mmhg_per_s: band("mmHg/s"),
    inflation_margin_mmhg: z.number().positive(),
    cuff_edge_placement_cm: band("cm"),
    cuff_bladder_fit_standard: cuffBladderFitStandard.nullable(),
    sequence_mastery: z
      .object({
        min_score: z.number().min(0).max(100),
        consecutive_attempts: z.number().int().positive(),
      })
      .strict(),
    terminal_digit_window: z.number().int().positive(),
    palpation_agreement_mmhg: z.number().positive(),
    circumference_agreement_cm: z.number().positive(),
    tracking_loss_extrapolate_ms: z.number().int().positive(),
    tracking_loss_hold_ms: z.number().int().positive(),
    // To be set from milestone M1 evidence via the needle laboratory (ADR-002).
    needle_confidence_threshold: z.number().min(0).max(1).nullable(),
    sync_budget_ms: z.number().int().positive(),
    bluetooth_scoring_policy: z.enum(["warn", "refuse"]),
  })
  .strict();

export type Config = z.infer<typeof configSchema>;
export type CuffBladderFitStandard = z.infer<typeof cuffBladderFitStandard>;
