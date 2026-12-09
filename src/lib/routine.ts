import { formatMinutesAsHHMM, parseHHMMToMinutes } from '@/lib/dates';

export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const DEFAULT_ACTIVE_DAYS: readonly number[] = [0, 1, 2, 3, 4];
export const MAX_STACKED_ENTRIES = 2;
export const ROUTINE_START_TIME = '08:00';
export const ROUTINE_END_TIME = '18:00';
export const ROUTINE_WINDOW_MINUTES = 600;
export const DEFAULT_LAB_SPAN_SLOTS = 3;

/** Computes how many slots fit in the fixed 8:00 AM – 6:00 PM (600 min) window. */
export function computeFixedWindowSlotCount(slotDurationMin: number): number {
  const duration = Math.max(30, Math.min(240, Math.trunc(slotDurationMin)));
  return Math.max(1, Math.floor(ROUTINE_WINDOW_MINUTES / duration));
}

/** Resolves automatic slot span: 1 for theory, up to labSpanSlots for lab within remaining slots. */
export function resolveCourseSpanSlots(
  courseType: 'theory' | 'lab',
  labSpanSlots: number,
  startSlot: number,
  slotCount: number
): number {
  if (courseType !== 'lab') return 1;
  const preferred = Math.max(1, Math.trunc(labSpanSlots));
  const remaining = Math.max(1, slotCount - startSlot);
  return Math.min(preferred, remaining);
}

export interface RoutineSlot {
  index: number;
  startTime: string;
  endTime: string;
  label: string;
}

export interface RoutineEntrySpan {
  id?: number;
  dayOfWeek: number;
  startSlot: number;
  spanSlots: number;
  stackOrder?: number;
}

export type PlacementCheckResult =
  | { ok: true; stackOrder: 0 | 1; hasOverlap: boolean }
  | { ok: false; reason: string };

/** Parses activeDays JSON string into sorted unique weekday indices (0=Sun..6=Sat). */
export function parseActiveDays(raw: string): number[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_ACTIVE_DAYS];
    const valid = parsed.filter(
      (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 6
    );
    const unique = Array.from(new Set(valid)).sort((a, b) => a - b);
    return unique.length > 0 ? unique : [...DEFAULT_ACTIVE_DAYS];
  } catch {
    return [...DEFAULT_ACTIVE_DAYS];
  }
}

/** Builds back-to-back slot definitions from startTime (HH:MM), slotCount, and duration. */
export function buildRoutineSlots(
  startTime: string,
  slotCount: number,
  slotDurationMin: number
): RoutineSlot[] {
  const startMin = parseHHMMToMinutes(startTime);
  const count = Math.max(0, Math.trunc(slotCount));
  const duration = Math.max(1, Math.trunc(slotDurationMin));

  const slots: RoutineSlot[] = [];
  for (let i = 0; i < count; i += 1) {
    const slotStartMin = startMin + i * duration;
    const slotEndMin = slotStartMin + duration;
    const slotStart = formatMinutesAsHHMM(slotStartMin);
    const slotEnd = formatMinutesAsHHMM(slotEndMin);
    slots.push({
      index: i,
      startTime: slotStart,
      endTime: slotEnd,
      label: slotStart,
    });
  }
  return slots;
}

/** Returns true if two routine spans share the same day and overlap in at least one slot. */
export function entriesOverlap(a: RoutineEntrySpan, b: RoutineEntrySpan): boolean {
  if (a.dayOfWeek !== b.dayOfWeek) return false;
  const aEnd = a.startSlot + a.spanSlots;
  const bEnd = b.startSlot + b.spanSlots;
  return a.startSlot < bEnd && b.startSlot < aEnd;
}

/** Validates bounds and max-2 stacking for placing/updating a routine entry. */
export function checkEntryPlacement(
  candidate: RoutineEntrySpan,
  existingEntries: RoutineEntrySpan[],
  slotCount: number,
  activeDays: number[]
): PlacementCheckResult {
  if (!activeDays.includes(candidate.dayOfWeek)) {
    return { ok: false, reason: 'Selected day is not active in routine settings.' };
  }
  if (candidate.startSlot < 0 || candidate.spanSlots < 1) {
    return { ok: false, reason: 'Invalid start slot or duration.' };
  }
  if (candidate.startSlot + candidate.spanSlots > slotCount) {
    return {
      ok: false,
      reason: `Class extends past the last slot (${slotCount}). Reduce span or choose an earlier slot.`,
    };
  }

  const others = existingEntries.filter(
    (entry) => candidate.id === undefined || entry.id !== candidate.id
  );
  const overlapping = others.filter((entry) => entriesOverlap(candidate, entry));

  for (let slot = candidate.startSlot; slot < candidate.startSlot + candidate.spanSlots; slot += 1) {
    const countInSlot = overlapping.filter(
      (entry) => slot >= entry.startSlot && slot < entry.startSlot + entry.spanSlots
    ).length;
    if (countInSlot >= MAX_STACKED_ENTRIES) {
      return {
        ok: false,
        reason: 'At most 2 classes can be stacked in the same time slot.',
      };
    }
  }

  if (overlapping.length === 0) {
    return { ok: true, stackOrder: 0, hasOverlap: false };
  }

  const usedOrders = new Set(overlapping.map((entry) => entry.stackOrder ?? 0));
  const stackOrder: 0 | 1 = usedOrders.has(0) ? 1 : 0;
  return { ok: true, stackOrder, hasOverlap: true };
}

/** Returns IDs of entries that fall outside the new slotCount or activeDays. */
export function findOutOfBoundsEntryIds(
  entries: (RoutineEntrySpan & { id: number })[],
  nextSlotCount: number,
  nextActiveDays: number[]
): number[] {
  const activeSet = new Set(nextActiveDays);
  return entries
    .filter(
      (entry) =>
        !activeSet.has(entry.dayOfWeek) || entry.startSlot + entry.spanSlots > nextSlotCount
    )
    .map((entry) => entry.id);
}
