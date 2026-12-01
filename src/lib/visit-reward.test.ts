import assert from "node:assert/strict";
import { test } from "node:test";
import { isValidVisitReward } from "./visit-reward";

test("accepts a 15% reward after 6 completed visits", () => {
  assert.equal(isValidVisitReward({ visitsRequired: 6, discountPercent: 15 }), true);
});

test("rejects visit rewards outside valid visit and percentage ranges", () => {
  assert.equal(isValidVisitReward({ visitsRequired: 0, discountPercent: 10 }), false);
  assert.equal(isValidVisitReward({ visitsRequired: 6, discountPercent: 101 }), false);
  assert.equal(isValidVisitReward({ visitsRequired: 5.5, discountPercent: 10 }), false);
});