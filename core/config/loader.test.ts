import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  ConfigValidationError,
  DecisionRequiredError,
  loadConfig,
  requireCuffBladderFitStandard,
  requireNeedleConfidenceThreshold,
} from "./loader.js";

// The test (not the loader) reads the file: core stays pure, tests do I/O.
const thresholdsPath = fileURLToPath(
  new URL("../../content/config/thresholds.json", import.meta.url),
);
const shipped = () => JSON.parse(readFileSync(thresholdsPath, "utf8"));

describe("configuration loader", () => {
  it("loads the shipped thresholds file", () => {
    const config = loadConfig(shipped());
    expect(config.version).toBe("1.0.0");
    expect(config.marking_tolerance_mmhg).toBe(4);
    expect(config.deflation_rate_band_mmhg_per_s).toEqual({ min: 2, max: 3 });
    expect(config.terminal_digit_window).toBe(10);
  });

  it("refuses to load when a parameter is missing, rather than defaulting", () => {
    const raw = shipped();
    delete raw.marking_tolerance_mmhg;
    expect(() => loadConfig(raw)).toThrow(ConfigValidationError);
  });

  it("refuses to load an unknown parameter", () => {
    const raw = shipped();
    raw.marking_tolerance = 4; // misspelled: would silently shadow the real one
    expect(() => loadConfig(raw)).toThrow(ConfigValidationError);
  });

  it("refuses a version-less configuration", () => {
    const raw = shipped();
    delete raw.version;
    expect(() => loadConfig(raw)).toThrow(ConfigValidationError);
  });

  it("refuses an inverted band", () => {
    const raw = shipped();
    raw.deflation_rate_band_mmhg_per_s = { min: 3, max: 2 };
    expect(() => loadConfig(raw)).toThrow(ConfigValidationError);
  });

  it("loads with cuff_bladder_fit_standard unset, but reading it fails loudly", () => {
    const config = loadConfig(shipped());
    expect(config.cuff_bladder_fit_standard).toBeNull();
    expect(() => requireCuffBladderFitStandard(config)).toThrow(
      DecisionRequiredError,
    );
  });

  it("needle_confidence_threshold is unset until milestone M1 evidence sets it", () => {
    const config = loadConfig(shipped());
    expect(() => requireNeedleConfidenceThreshold(config)).toThrow(
      DecisionRequiredError,
    );
  });
});
