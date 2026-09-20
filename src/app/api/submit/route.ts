import { NextResponse } from "next/server";
import { Resend } from "resend";
import { validatePayload } from "@/lib/validation";

export const runtime = "nodejs";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validated = validatePayload(json);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const data = validated.data;
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Email is not configured (missing RESEND_API_KEY)." },
      { status: 500 },
    );
  }

  const to = process.env.EMAIL_TO || "exexpod@gmail.com";
  const from =
    process.env.EMAIL_FROM || "Exclusive Express Safety <onboarding@resend.dev>";

  const subjectPrefix = data.injuryReport
    ? "[INJURY REPORT]"
    : "[Daily Safety Ack]";
  const subject = `${subjectPrefix} ${data.employeeName} — ${data.date} (${data.hub})`;

  const base64 = data.signatureDataUrl.replace(/^data:image\/png;base64,/, "");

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
    ["Lunch/Meal break taken", "Yes"],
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

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to: [to],
      subject,
      html,
      text: textLines.join("\n"),
      attachments: [
        {
          filename: `signature-${data.employeeName.replace(/[^\w.-]+/g, "_")}-${data.date}.png`,
          content: base64,
          inlineContentId: "employee-signature",
        },
      ],
    });

    if (result.error) {
      console.error("Resend error:", result.error);
      return NextResponse.json(
        { error: result.error.message || "Failed to send email." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      id: result.data?.id ?? null,
    });
  } catch (err) {
    console.error("Submit error:", err);
    return NextResponse.json(
      { error: "Unexpected error while sending email." },
      { status: 500 },
    );
  }
}
