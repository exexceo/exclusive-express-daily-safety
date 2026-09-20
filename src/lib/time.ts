/** Helpers for America/Los_Angeles (Pacific) defaults. */

export function todayPacificDateInput(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function nowPacificTimeInput(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  // en-US hour12:false can still yield "24" for midnight in some engines
  const h = hour === "24" ? "00" : hour.padStart(2, "0");
  return `${h}:${minute.padStart(2, "0")}`;
}

export function formatPacificDisplay(date: string, time: string): string {
  return `${date} ${time} PT`;
}
