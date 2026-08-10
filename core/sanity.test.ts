import { expect, it } from "vitest";

// BLD-MBPT-001 §2.1 step 3: one trivial passing test proving the core's
// suite runs, and runs fast. If `npm run test:core` ever takes more than a
// couple of seconds, fix that before adding more tests.
it("the core test suite runs", () => {
  expect(1 + 1).toBe(2);
});
