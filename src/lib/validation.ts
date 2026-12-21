import {
  isLunchBreakStatus,
  type LunchBreakStatus,
} from "@/lib/lunch";

export type Hub = "Cerritos" | "Union City" | "Other";

export type SafetyFormPayload = {
  date: string;
  employeeName: string;
  employeePhone?: string;
  supervisorName: string;
  hub: Hub;
  truckRoute?: string;
  ack1: boolean;
  ack2: boolean;
  ack3: boolean;
  ack4: boolean;
  lunchBreakStatus: LunchBreakStatus;
  lunchInitials: string;
  injuryReport: boolean;
  injuryDescription?: string;
  notifySupervisor: boolean;
  signatureDataUrl: string;
  timeSigned: string;
};

export function validatePayload(body: unknown): {
  ok: true;
  data: SafetyFormPayload;
} | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body." };
  }
  const b = body as Record<string, unknown>;

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const bool = (v: unknown) => v === true;

  const date = str(b.date);
  const employeeName = str(b.employeeName);
  const employeePhone = str(b.employeePhone);
  const supervisorName = str(b.supervisorName);
  const hub = str(b.hub) as Hub;
  const truckRoute = str(b.truckRoute);
  const lunchInitials = str(b.lunchInitials);
  const injuryDescription = str(b.injuryDescription);
  const signatureDataUrl = str(b.signatureDataUrl);
  const timeSigned = str(b.timeSigned);

  if (!date) return { ok: false, error: "Date is required." };
  if (!employeeName) return { ok: false, error: "Employee name is required." };
  if (!supervisorName) return { ok: false, error: "Supervisor name is required." };
  if (!["Cerritos", "Union City", "Other"].includes(hub)) {
    return { ok: false, error: "Hub is required." };
  }
  if (!bool(b.ack1) || !bool(b.ack2) || !bool(b.ack3) || !bool(b.ack4)) {
    return { ok: false, error: "All four acknowledgment points must be confirmed." };
  }
  if (!isLunchBreakStatus(b.lunchBreakStatus)) {
    return { ok: false, error: "Please select a lunch/meal break option." };
  }
  if (!lunchInitials) {
    return { ok: false, error: "Lunch/meal break initials are required." };
  }
  if (!signatureDataUrl.startsWith("data:image/png;base64,")) {
    return { ok: false, error: "A valid signature is required." };
  }
  if (!timeSigned) return { ok: false, error: "Time signed is required." };

  const injuryReport = bool(b.injuryReport);
  if (injuryReport && !injuryDescription) {
    return {
      ok: false,
      error: "Please describe the injury or concern.",
    };
  }

  return {
    ok: true,
    data: {
      date,
      employeeName,
      employeePhone: employeePhone || undefined,
      supervisorName,
      hub,
      truckRoute: truckRoute || undefined,
      ack1: true,
      ack2: true,
      ack3: true,
      ack4: true,
      lunchBreakStatus: b.lunchBreakStatus,
      lunchInitials,
      injuryReport,
      injuryDescription: injuryReport ? injuryDescription : undefined,
      notifySupervisor: injuryReport ? bool(b.notifySupervisor) : false,
      signatureDataUrl,
      timeSigned,
    },
  };
}
