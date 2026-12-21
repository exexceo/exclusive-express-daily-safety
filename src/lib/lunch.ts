export const LUNCH_BREAK_TAKEN = "taken" as const;
export const LUNCH_BREAK_SHORT_SHIFT = "short_shift" as const;

export type LunchBreakStatus =
  | typeof LUNCH_BREAK_TAKEN
  | typeof LUNCH_BREAK_SHORT_SHIFT;

export const LUNCH_BREAK_OPTIONS: ReadonlyArray<{
  value: LunchBreakStatus;
  label: string;
}> = [
  {
    value: LUNCH_BREAK_TAKEN,
    label: "Yes, I did take my Lunch/Meal break as required.",
  },
  {
    value: LUNCH_BREAK_SHORT_SHIFT,
    label: "No, I worked 5 hours or less. No meal break required.",
  },
];

export function isLunchBreakStatus(value: unknown): value is LunchBreakStatus {
  return value === LUNCH_BREAK_TAKEN || value === LUNCH_BREAK_SHORT_SHIFT;
}

export function lunchBreakLabel(status: LunchBreakStatus): string {
  const option = LUNCH_BREAK_OPTIONS.find((item) => item.value === status);
  return option?.label ?? status;
}
