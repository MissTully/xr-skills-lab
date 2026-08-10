import {
  configSchema,
  type Config,
  type CuffBladderFitStandard,
} from "./schema.js";

/** The configuration failed schema validation and was refused (invariant I-2). */
export class ConfigValidationError extends Error {
  constructor(detail: string) {
    super(
      `Configuration refused to load: ${detail}. ` +
        `A configuration that fails validation never falls back to defaults.`,
    );
    this.name = "ConfigValidationError";
  }
}

/** A parameter whose value is an open decision was read before the decision closed. */
export class DecisionRequiredError extends Error {
  constructor(parameter: string, reference: string) {
    super(
      `${parameter} is explicitly unset: DECISION REQUIRED (${reference}). ` +
        `Nothing may guess this value; close the decision and set it in configuration.`,
    );
    this.name = "DecisionRequiredError";
  }
}

/**
 * Validate and return a configuration. Pure: the caller supplies the parsed
 * JSON value; this function never touches a file system or network.
 * An invalid configuration throws rather than defaulting (invariant I-2).
 */
export function loadConfig(raw: unknown): Config {
  const result = configSchema.safeParse(raw);
  if (!result.success) {
    const detail = result.error.issues
      .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("; ");
    throw new ConfigValidationError(detail);
  }
  return result.data;
}

/**
 * Objective B2's scoring rule depends on this. It is left unset until the
 * partner institution confirms the standard in writing (INSTR-MBPT-001 §11.2),
 * so anything depending on it fails loudly rather than silently guessing.
 */
export function requireCuffBladderFitStandard(
  config: Config,
): CuffBladderFitStandard {
  if (config.cuff_bladder_fit_standard === null) {
    throw new DecisionRequiredError(
      "cuff_bladder_fit_standard",
      "INSTR-MBPT-001 §11.2",
    );
  }
  return config.cuff_bladder_fit_standard;
}

/** Set from milestone M1 evidence via the needle laboratory (ADR-002). */
export function requireNeedleConfidenceThreshold(config: Config): number {
  if (config.needle_confidence_threshold === null) {
    throw new DecisionRequiredError(
      "needle_confidence_threshold",
      "milestone M1 / ADR-002",
    );
  }
  return config.needle_confidence_threshold;
}
