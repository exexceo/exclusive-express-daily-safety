import { NextResponse } from "next/server";
import { Resend } from "resend";
import { buildSubmissionEmail } from "@/lib/email";
import { validatePayload } from "@/lib/validation";

export const runtime = "nodejs";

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

  const { subject, html, text } = buildSubmissionEmail(data);
  const base64 = data.signatureDataUrl.replace(/^data:image\/png;base64,/, "");

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to: [to],
      subject,
      html,
      text,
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
