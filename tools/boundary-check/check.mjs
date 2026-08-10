#!/usr/bin/env node
// The dependency boundary check (BLD-MBPT-001 §2.1 step 4; ARC-MBPT-001 §2).
//
// The core depends on nothing: no browser, camera, audio or device library,
// no node builtins, no framework. This script fails the build if anything
// under /core imports outside the allowlist, or reaches outside /core with
// a relative import. A boundary added before the leak is a rule; one added
// after is a refactor.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname, sep } from "node:path";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..", "..");
const CORE = join(ROOT, "core");

// Pure schema validation is the single permitted dependency (ARC-MBPT-001 §4.9).
const ALLOWED_PACKAGES = new Set(["zod"]);

// Tests inside core may use the test runner and node's fs to read fixtures;
// the production code they test may not.
const TEST_ONLY_PACKAGES = new Set(["vitest", "node:fs", "node:url", "node:path"]);

const IMPORT_RE =
  /(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|(?:^|\n)\s*import\s*['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (/\.(ts|tsx|js|mjs|cjs)$/.test(name)) yield path;
  }
}

const violations = [];

for (const file of walk(CORE)) {
  const isTest = /\.test\.(ts|tsx|js|mjs)$/.test(file);
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(IMPORT_RE)) {
    const specifier = match[1] ?? match[2] ?? match[3] ?? match[4];
    if (!specifier) continue;

    if (specifier.startsWith(".")) {
      const target = resolve(dirname(file), specifier);
      if (!(target + sep).startsWith(CORE + sep) && target !== CORE) {
        violations.push(
          `${file}: relative import escapes /core: "${specifier}"`,
        );
      }
      continue;
    }

    const pkg = specifier.startsWith("@")
      ? specifier.split("/").slice(0, 2).join("/")
      : specifier.startsWith("node:")
        ? specifier
        : specifier.split("/")[0];

    if (ALLOWED_PACKAGES.has(pkg)) continue;
    if (isTest && TEST_ONLY_PACKAGES.has(pkg)) continue;

    violations.push(
      `${file}: forbidden import "${specifier}" ` +
        (isTest
          ? "(not on the test allowlist)"
          : "(core imports nothing outside itself except zod)"),
    );
  }
}

if (violations.length > 0) {
  console.error("CORE BOUNDARY VIOLATED — the build must not proceed:\n");
  for (const v of violations) console.error("  " + v);
  console.error(
    "\nThe core must be runnable from a command line over a JSON attempt " +
      "record with no browser present (INSTR-MBPT-001 §6.2).",
  );
  process.exit(1);
}

console.log("Core boundary intact: no outward import under /core.");
