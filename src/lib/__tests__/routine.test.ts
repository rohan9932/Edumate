import {
  buildRoutineSlots,
  checkEntryPlacement,
  computeFixedWindowSlotCount,
  entriesOverlap,
  findOutOfBoundsEntryIds,
  parseActiveDays,
  resolveCourseSpanSlots,
} from '@/lib/routine';

describe('routine helpers', () => {
  it('parses activeDays JSON and falls back cleanly on invalid input', () => {
    expect(parseActiveDays('[4, 0, 2, 0]')).toEqual([0, 2, 4]);
    expect(parseActiveDays('bad-json')).toEqual([0, 1, 2, 3, 4]);
    expect(parseActiveDays('[]')).toEqual([0, 1, 2, 3, 4]);
  });

  it('builds back-to-back slot times from startTime and duration', () => {
    const slots = buildRoutineSlots('08:00', 3, 50);
    expect(slots).toEqual([
      { index: 0, startTime: '08:00', endTime: '08:50', label: '08:00' },
      { index: 1, startTime: '08:50', endTime: '09:40', label: '08:50' },
      { index: 2, startTime: '09:40', endTime: '10:30', label: '09:40' },
    ]);
  });

  it('detects overlapping spans only on the same day', () => {
    const labA = { dayOfWeek: 1, startSlot: 2, spanSlots: 3 };
    const labB = { dayOfWeek: 1, startSlot: 4, spanSlots: 2 };
    const otherDay = { dayOfWeek: 2, startSlot: 2, spanSlots: 3 };
    const adjacent = { dayOfWeek: 1, startSlot: 5, spanSlots: 1 };

    expect(entriesOverlap(labA, labB)).toBe(true);
    expect(entriesOverlap(labA, otherDay)).toBe(false);
    expect(entriesOverlap(labA, adjacent)).toBe(false);
  });

  it('allows up to 2 stacked entries and rejects a 3rd overlapping entry', () => {
    const existing = [
      { id: 1, dayOfWeek: 1, startSlot: 0, spanSlots: 3, stackOrder: 0 },
    ];
    const second = checkEntryPlacement(
      { dayOfWeek: 1, startSlot: 1, spanSlots: 2 },
      existing,
      6,
      [0, 1, 2, 3, 4]
    );
    expect(second).toEqual({ ok: true, stackOrder: 1, hasOverlap: true });

    const third = checkEntryPlacement(
      { dayOfWeek: 1, startSlot: 1, spanSlots: 1 },
      [...existing, { id: 2, dayOfWeek: 1, startSlot: 1, spanSlots: 2, stackOrder: 1 }],
      6,
      [0, 1, 2, 3, 4]
    );
    expect(third.ok).toBe(false);
  });

  it('rejects out-of-bounds spans and identifies pruned entries on settings shrink', () => {
    const outOfBounds = checkEntryPlacement(
      { dayOfWeek: 0, startSlot: 4, spanSlots: 3 },
      [],
      6,
      [0, 1, 2, 3, 4]
    );
    expect(outOfBounds.ok).toBe(false);

    const pruned = findOutOfBoundsEntryIds(
      [
        { id: 10, dayOfWeek: 0, startSlot: 0, spanSlots: 2 },
        { id: 11, dayOfWeek: 0, startSlot: 4, spanSlots: 2 },
        { id: 12, dayOfWeek: 4, startSlot: 1, spanSlots: 1 },
      ],
      5,
      [0, 1, 2, 3]
    );
    expect(pruned).toEqual([11, 12]);
  });

  it('computes fixed 8am-6pm slot count and automatic lab span up to remaining slots', () => {
    expect(computeFixedWindowSlotCount(50)).toBe(12);
    expect(computeFixedWindowSlotCount(60)).toBe(10);
    expect(computeFixedWindowSlotCount(30)).toBe(20);
    expect(resolveCourseSpanSlots('theory', 3, 0, 12)).toBe(1);
    expect(resolveCourseSpanSlots('lab', 3, 2, 12)).toBe(3);
    expect(resolveCourseSpanSlots('lab', 3, 10, 12)).toBe(2);
    expect(resolveCourseSpanSlots('lab', 3, 11, 12)).toBe(1);
  });
});
