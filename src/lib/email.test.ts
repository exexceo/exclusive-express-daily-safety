import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildSubmissionEmail, submissionRows, submissionSubject } from "./email";
import { lunchBreakLabel } from "./lunch";
import type { SafetyFormPayload } from "./validation";

function payload(
  overrides: Partial<SafetyFormPayload> = {},
): SafetyFormPayload {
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
    notifySupervisor: false,
    signatureDataUrl: "data:image/png;base64,abc123",
    timeSigned: "17:30",
    ...overrides,
  };
}

describe("submission email lunch/meal break", () => {
  it("keeps the daily safety subject for a short-shift acknowledgment", () => {
    const data = payload({ lunchBreakStatus: "short_shift" });
    assert.equal(
      submissionSubject(data),
      "[Daily Safety Ack] Alex Driver — 2026-12-21 (Cerritos)",
    );
  });

  it("uses the injury subject only when an injury is reported", () => {
    const data = payload({
      lunchBreakStatus: "short_shift",
      injuryReport: true,
      injuryDescription: "Twisted ankle",
    });
    assert.equal(
      submissionSubject(data),
      "[INJURY REPORT] Alex Driver — 2026-12-21 (Cerritos)",
    );
  });

  it("shows the selected short-shift option in the formatted email", () => {
    const data = payload({ lunchBreakStatus: "short_shift" });
    const rows = submissionRows(data);
    const lunchRow = rows.find(([label]) => label === "Lunch/Meal break");
    assert.deepEqual(lunchRow, [
      "Lunch/Meal break",
      "No, I worked 5 hours or less. No meal break required.",
    ]);

    const email = buildSubmissionEmail(data);
    assert.match(email.html, /No, I worked 5 hours or less\. No meal break required\./);
    assert.match(email.text, /Lunch\/Meal break: No, I worked 5 hours or less\. No meal break required\./);
    assert.doesNotMatch(email.html, /INJURY \/ CONCERN REPORT INCLUDED/);
    assert.equal(
      lunchBreakLabel("taken"),
      "Yes, I did take my Lunch/Meal break as required.",
    );
  });

  it("still shows the Yes option for a standard meal-break confirmation", () => {
    const rows = submissionRows(payload());
    const lunchRow = rows.find(([label]) => label === "Lunch/Meal break");
    assert.deepEqual(lunchRow, [
      "Lunch/Meal break",
      "Yes, I did take my Lunch/Meal break as required.",
    ]);
  });
});
