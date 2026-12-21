"use client";

import { FormEvent, useMemo, useState, type ReactNode } from "react";
import SignaturePad from "@/components/SignaturePad";
import {
  LUNCH_BREAK_OPTIONS,
  type LunchBreakStatus,
} from "@/lib/lunch";
import { nowPacificTimeInput, todayPacificDateInput } from "@/lib/time";
import type { Hub } from "@/lib/validation";

const ACK_POINTS = [
  "I have not sustained any work-related injury, illness, or physical discomfort during the course of my assigned duties today.",
  "I am physically able to perform my assigned tasks without limitation or restriction.",
  "I understand that if I experience or become aware of any injury, accident, or unsafe condition during my shift, I am required to report it immediately to my supervisor in accordance with company policy.",
  "I confirm that I have been provided the opportunity to report any incident or concern prior to signing this memorandum.",
] as const;

type Status =
  | { type: "idle" }
  | { type: "submitting" }
  | { type: "success" }
  | { type: "error"; message: string };

export default function SafetyForm() {
  const defaults = useMemo(
    () => ({
      date: todayPacificDateInput(),
      timeSigned: nowPacificTimeInput(),
    }),
    [],
  );

  const [date, setDate] = useState(defaults.date);
  const [employeeName, setEmployeeName] = useState("");
  const [employeePhone, setEmployeePhone] = useState("");
  const [supervisorName, setSupervisorName] = useState("Juan Leon");
  const [hub, setHub] = useState<Hub | "">("");
  const [truckRoute, setTruckRoute] = useState("");
  const [acks, setAcks] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    false,
    false,
    false,
  ]);
  const [lunchBreakStatus, setLunchBreakStatus] = useState<LunchBreakStatus | "">(
    "",
  );
  const [lunchInitials, setLunchInitials] = useState("");
  const [injuryReport, setInjuryReport] = useState(false);
  const [injuryDescription, setInjuryDescription] = useState("");
  const [notifySupervisor, setNotifySupervisor] = useState(false);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [timeSigned, setTimeSigned] = useState(defaults.timeSigned);
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [clientError, setClientError] = useState<string | null>(null);

  const disabled = status.type === "submitting" || status.type === "success";

  const toggleAck = (index: number) => {
    setAcks((prev) => {
      const next = [...prev] as [boolean, boolean, boolean, boolean];
      next[index] = !next[index];
      return next;
    });
  };

  const validateClient = (): string | null => {
    if (!date) return "Date is required.";
    if (!employeeName.trim()) return "Employee name is required.";
    if (!supervisorName.trim()) return "Supervisor name is required.";
    if (!hub) return "Please select a hub.";
    if (!acks.every(Boolean)) {
      return "Please confirm all four acknowledgment points.";
    }
    if (!lunchBreakStatus) {
      return "Please select a lunch/meal break option.";
    }
    if (!lunchInitials.trim()) {
      return "Lunch/meal break initials are required.";
    }
    if (injuryReport && !injuryDescription.trim()) {
      return "Please describe the injury or concern.";
    }
    if (!signatureDataUrl) return "Signature is required.";
    if (!timeSigned) return "Time signed is required.";
    return null;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (disabled) return;

    const err = validateClient();
    if (err) {
      setClientError(err);
      return;
    }
    setClientError(null);
    setStatus({ type: "submitting" });

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          employeeName: employeeName.trim(),
          employeePhone: employeePhone.trim() || undefined,
          supervisorName: supervisorName.trim(),
          hub,
          truckRoute: truckRoute.trim() || undefined,
          ack1: acks[0],
          ack2: acks[1],
          ack3: acks[2],
          ack4: acks[3],
          lunchBreakStatus,
          lunchInitials: lunchInitials.trim(),
          injuryReport,
          injuryDescription: injuryDescription.trim() || undefined,
          notifySupervisor,
          signatureDataUrl,
          timeSigned,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
      };

      if (!res.ok) {
        setStatus({
          type: "error",
          message: payload.error || "Submission failed. Please try again.",
        });
        return;
      }

      setStatus({ type: "success" });
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  };

  if (status.type === "success") {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
        <h2 className="text-lg font-semibold text-[var(--success)]">
          Submitted successfully
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Your daily safety acknowledgment
          {injuryReport ? " and injury/concern report" : ""} was emailed to
          operations.
        </p>
        <button
          type="button"
          className="mt-5 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          onClick={() => {
            window.location.reload();
          }}
        >
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <section className="space-y-4">
        <h2 className="border-b border-[var(--border)] pb-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Employee information
        </h2>

        <Field label="Date" required>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={disabled}
            className="input"
            required
          />
        </Field>

        <Field label="Employee Name" required>
          <input
            type="text"
            value={employeeName}
            onChange={(e) => setEmployeeName(e.target.value)}
            disabled={disabled}
            className="input"
            autoComplete="name"
            required
            placeholder="Full legal name"
          />
        </Field>

        <Field label="Employee Phone" hint="Optional">
          <input
            type="tel"
            value={employeePhone}
            onChange={(e) => setEmployeePhone(e.target.value)}
            disabled={disabled}
            className="input"
            autoComplete="tel"
            placeholder="(xxx) xxx-xxxx"
          />
        </Field>

        <Field label="Supervisor Name" required>
          <input
            type="text"
            value={supervisorName}
            onChange={(e) => setSupervisorName(e.target.value)}
            disabled={disabled}
            className="input"
            required
          />
        </Field>

        <Field label="Hub" required>
          <select
            value={hub}
            onChange={(e) => setHub(e.target.value as Hub | "")}
            disabled={disabled}
            className="input"
            required
          >
            <option value="">Select hub…</option>
            <option value="Cerritos">Cerritos</option>
            <option value="Union City">Union City</option>
            <option value="Other">Other</option>
          </select>
        </Field>

        <Field label="Truck # / Route" hint="Optional">
          <input
            type="text"
            value={truckRoute}
            onChange={(e) => setTruckRoute(e.target.value)}
            disabled={disabled}
            className="input"
            placeholder="e.g. T-12 / Route 5"
          />
        </Field>
      </section>

      <section className="space-y-3">
        <h2 className="border-b border-[var(--border)] pb-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Daily acknowledgment
        </h2>
        <p className="text-sm text-[var(--ink)]">
          <strong>Subject:</strong> Daily Acknowledgment of No Work-Related
          Injuries
        </p>
        <p className="text-sm text-[var(--muted)]">
          I, the undersigned employee, hereby acknowledge and confirm the
          following:
        </p>
        <ul className="space-y-3">
          {ACK_POINTS.map((text, i) => (
            <li key={i}>
              <label className="flex gap-3 rounded-md border border-[var(--border)] bg-[#fafbfc] p-3 text-sm leading-snug">
                <input
                  type="checkbox"
                  checked={acks[i]}
                  onChange={() => toggleAck(i)}
                  disabled={disabled}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  required
                />
                <span>
                  <span className="font-semibold">{i + 1}.</span> {text}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <p className="rounded-md bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
          Should I fail to report any injury or incident when it occurs, I
          understand that it may affect my ability to seek workers&apos;
          compensation benefits and may be subject to further company review.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="border-b border-[var(--border)] pb-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Lunch / meal break
        </h2>
        <fieldset className="space-y-3" disabled={disabled}>
          <legend className="sr-only">Lunch / meal break option</legend>
          {LUNCH_BREAK_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex gap-3 rounded-md border border-[var(--border)] bg-[#fafbfc] p-3 text-sm"
            >
              <input
                type="checkbox"
                checked={lunchBreakStatus === option.value}
                onChange={(e) =>
                  setLunchBreakStatus(e.target.checked ? option.value : "")
                }
                disabled={disabled}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
        <Field label="Initials" required>
          <input
            type="text"
            value={lunchInitials}
            onChange={(e) => setLunchInitials(e.target.value.toUpperCase())}
            disabled={disabled}
            className="input max-w-[8rem] uppercase tracking-widest"
            maxLength={6}
            required
            placeholder="AB"
          />
        </Field>
      </section>

      <section className="space-y-3">
        <h2 className="border-b border-[var(--border)] pb-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Injury / concern (optional)
        </h2>
        <label className="flex gap-3 rounded-md border border-[var(--border)] p-3 text-sm">
          <input
            type="checkbox"
            checked={injuryReport}
            onChange={(e) => {
              setInjuryReport(e.target.checked);
              if (!e.target.checked) {
                setInjuryDescription("");
                setNotifySupervisor(false);
              }
            }}
            disabled={disabled}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="font-medium">
            I need to report an injury/concern
          </span>
        </label>
        {injuryReport && (
          <div className="space-y-3 rounded-md border border-red-200 bg-red-50/60 p-3">
            <Field label="Description" required>
              <textarea
                value={injuryDescription}
                onChange={(e) => setInjuryDescription(e.target.value)}
                disabled={disabled}
                className="input min-h-[100px] resize-y"
                required
                placeholder="Describe the injury, incident, or concern…"
              />
            </Field>
            <label className="flex gap-3 text-sm">
              <input
                type="checkbox"
                checked={notifySupervisor}
                onChange={(e) => setNotifySupervisor(e.target.checked)}
                disabled={disabled}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
              />
              <span>Notify supervisor</span>
            </label>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="border-b border-[var(--border)] pb-2 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Employee declaration &amp; signature
        </h2>
        <p className="text-sm text-[var(--muted)]">
          I affirm that the information provided above is true and accurate to
          the best of my knowledge.
        </p>
        <Field label="Employee Signature" required asLabel={false}>
          <SignaturePad onChange={setSignatureDataUrl} disabled={disabled} />
        </Field>
        <Field label="Time Signed (Pacific)" required>
          <input
            type="time"
            value={timeSigned}
            onChange={(e) => setTimeSigned(e.target.value)}
            disabled={disabled}
            className="input max-w-[12rem]"
            required
          />
        </Field>
      </section>

      {(clientError || status.type === "error") && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-[var(--danger)]"
        >
          {clientError || (status.type === "error" ? status.message : null)}
        </div>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="flex w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 py-3 text-base font-semibold text-white hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status.type === "submitting" ? "Submitting…" : "Submit acknowledgment"}
      </button>
    </form>
  );
}

function Field({
  label,
  required,
  hint,
  children,
  asLabel = true,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
  asLabel?: boolean;
}) {
  const Wrapper = asLabel ? "label" : "div";
  return (
    <Wrapper className="block space-y-1.5">
      <span className="flex items-baseline justify-between gap-2 text-sm font-medium text-[var(--ink)]">
        <span>
          {label}
          {required ? <span className="text-[var(--danger)]"> *</span> : null}
        </span>
        {hint ? (
          <span className="text-xs font-normal text-[var(--muted)]">{hint}</span>
        ) : null}
      </span>
      {children}
    </Wrapper>
  );
}
