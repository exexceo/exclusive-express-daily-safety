import { lunchBreakLabel } from "@/lib/lunch";
import type { SafetyFormPayload } from "@/lib/validation";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function submissionSubject(data: SafetyFormPayload): string {
  const subjectPrefix = data.injuryReport
    ? "[INJURY REPORT]"
    : "[Daily Safety Ack]";
  return `${subjectPrefix} ${data.employeeName} — ${data.date} (${data.hub})`;
}

export function submissionRows(data: SafetyFormPayload): Array<[string, string]> {
  const rows: Array<[string, string]> = [
    ["Date", data.date],
    ["Employee Name", data.employeeName],
    ["Employee Phone", data.employeePhone || "—"],
    ["Supervisor Name", data.supervisorName],
    ["Hub", data.hub],
    ["Truck # / Route", data.truckRoute || "—"],
    ["Ack 1 — No work-related injury today", "Confirmed"],
    ["Ack 2 — Physically able to perform tasks", "Confirmed"],
    ["Ack 3 — Will report injury/unsafe condition immediately", "Confirmed"],
    ["Ack 4 — Opportunity to report prior to signing", "Confirmed"],
    ["Lunch/Meal break", lunchBreakLabel(data.lunchBreakStatus)],
    ["Lunch/Meal initials", data.lunchInitials],
    ["Time Signed (Pacific)", data.timeSigned],
    ["Injury/concern reported", data.injuryReport ? "YES" : "No"],
  ];

  if (data.injuryReport) {
    rows.push(["Injury/concern description", data.injuryDescription || "—"]);
    rows.push([
      "Notify supervisor requested",
      data.notifySupervisor ? "Yes" : "No",
    ]);
  }

  return rows;
}

export function buildSubmissionEmail(data: SafetyFormPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const rows = submissionRows(data);
  const tableRows = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 10px;border:1px solid #d8dde3;font-weight:600;width:40%;vertical-align:top;">${escapeHtml(k)}</td><td style="padding:8px 10px;border:1px solid #d8dde3;vertical-align:top;white-space:pre-wrap;">${escapeHtml(v)}</td></tr>`,
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a;background:#f4f5f7;padding:24px;">
  <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #d8dde3;border-radius:8px;overflow:hidden;">
    <div style="background:#1e3a5f;color:#fff;padding:16px 20px;">
      <h1 style="margin:0;font-size:18px;font-weight:600;">Daily Employee Safety, Injury and Lunch Break Acknowledgment</h1>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.9;">Exclusive Express Inc.</p>
    </div>
    <div style="padding:20px;">
      ${
        data.injuryReport
          ? `<p style="margin:0 0 16px;padding:10px 12px;background:#fef3f2;border:1px solid #fecdca;border-radius:6px;color:#b42318;font-weight:600;">INJURY / CONCERN REPORT INCLUDED</p>`
          : ""
      }
      <table style="width:100%;border-collapse:collapse;font-size:14px;">${tableRows}</table>
      <p style="margin:20px 0 8px;font-size:14px;font-weight:600;">Employee Signature</p>
      <img src="cid:employee-signature" alt="Employee signature" style="max-width:100%;height:auto;border:1px solid #d8dde3;border-radius:4px;background:#fff;" />
      <p style="margin:24px 0 0;font-size:12px;color:#5c6570;text-align:center;line-height:1.5;">
        EXCLUSIVE EXPRESS INC<br/>
        11447 Beach Street, Cerritos, CA 90703<br/>
        exexceo@gmail.com · 866/702-5772
      </p>
    </div>
  </div>
</body>
</html>`.trim();

  const textLines = [
    "Daily Employee Safety, Injury and Lunch Break Acknowledgment",
    "Exclusive Express Inc.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "(Signature attached as PNG)",
    "",
    "EXCLUSIVE EXPRESS INC",
    "11447 Beach Street, Cerritos, CA 90703",
    "exexceo@gmail.com  866/702-5772",
  ];

  return {
    subject: submissionSubject(data),
    html,
    text: textLines.join("\n"),
  };
}
