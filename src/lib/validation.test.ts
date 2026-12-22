import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validatePayload } from "./validation";

const SIGNATURE = "data:image/png;base64,abc123";

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    date: "2026-12-21",
    employeeName: "Alex Driver",
    supervisorName: "Juan Leon",
    hub: "Cerritos",
    ack1: true,
    ack2: true,
    ack3: true,
    ack4: true,
    lunchBreakStatus: "taken",
    lunchInitials: "AD",
    injuryReport: false,
    signatureDataUrl: SIGNATURE,
    timeSigned: "17:30",
    ...overrides,
  };
}

describe("validatePayload lunch/meal break", () => {
  it("accepts the existing Yes meal-break confirmation", () => {
    const result = validatePayload(validBody());
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.lunchBreakStatus, "taken");
    }
  });

  it("accepts a short-shift submission without a missed-meal explanation", () => {
    const result = validatePayload(
      validBody({
        lunchBreakStatus: "short_shift",
      }),
    );
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.lunchBreakStatus, "short_shift");
      assert.equal(result.data.injuryReport, false);
      assert.equal(result.data.injuryDescription, undefined);
    }
  });

  it("rejects a submission with no lunch/meal break option selected", () => {
    const result = validatePayload(validBody({ lunchBreakStatus: "" }));
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /lunch\/meal break option/i);
    }
  });

  it("still requires lunch/meal initials for a short-shift submission", () => {
    const result = validatePayload(
      validBody({
        lunchBreakStatus: "short_shift",
        lunchInitials: "",
      }),
    );
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /initials/i);
    }
  });

  it("still requires an injury description when an injury is reported", () => {
    const result = validatePayload(
      validBody({
        lunchBreakStatus: "short_shift",
        injuryReport: true,
        injuryDescription: "",
      }),
    );
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /injury or concern/i);
    }
  });
});
