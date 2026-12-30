import {
  buildRoutineSlots,
  checkEntryPlacement,
  computeFixedWindowSlotCount,
  entriesOverlap,
  findOutOfBoundsEntryIds,
  parseActiveDays,
  resolveCourseSpanSlots,
} from '@/lib/routine';
import { parseRoutineFile } from '@/lib/routineFormat';

describe('routine helpers', () => {
  it('parses activeDays JSON and falls back cleanly on invalid input', () => {
    expect(parseActiveDays('[4, 0, 2, 0]')).toEqual([0, 2, 4]);
    expect(parseActiveDays('bad-json')).toEqual([0, 1, 2, 3, 4]);
    expect(parseActiveDays('[]')).toEqual([0, 1, 2, 3, 4]);
  });

  it('builds back-to-back slot times from startTime and duration', () => {
    const slots = buildRoutineSlots('08:00', 3, 50);
    expect(slots).toEqual([
      { index: 0, startTime: '08:00', endTime: '08:50' },
      { index: 1, startTime: '08:50', endTime: '09:40' },
      { index: 2, startTime: '09:40', endTime: '10:30' },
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

  it('parses a .routine file with settings, multi-slot labs, stacked entries, and empty rooms', () => {
    const sample = `
# Routine settings
duration: 50
lab_slots: 3
days: Sun, Mon, Tue, Wed, Thu
view: horizontal
show_title: true

Sun | 3+3 | CSE 3100 | Software Development-IV | lab | 7B01
Sun | 6   | CSE 3101 | Mathematical Analysis for Computer Science | theory | 7A06
Mon | 3+3 | CSE 3118 | Microprocessors and Microcontrollers Lab | lab | 7B07
Mon | 3+3 | EEE 2202 | Circuits Lab | lab | Lab-4
Tue | 1+3 | CSE 3104 | Database Lab | lab |
`;
    const parsed = parseRoutineFile(sample);
    expect(parsed.slotCount).toBe(12);
    expect(parsed.slotDurationMin).toBe(50);
    expect(parsed.labSpanSlots).toBe(3);
    expect(parsed.activeDays).toEqual([0, 1, 2, 3, 4]);
    expect(parsed.viewMode).toBe('horizontal');
    expect(parsed.showCourseTitle).toBe(true);
    expect(parsed.entries).toHaveLength(5);
    expect(parsed.entries[0]).toMatchObject({
      dayOfWeek: 0,
      startSlot: 2,
      spanSlots: 3,
      stackOrder: 0,
      courseCode: 'CSE 3100',
      courseType: 'lab',
      room: '7B01',
    });
    expect(parsed.entries[3]?.stackOrder).toBe(1);
    expect(parsed.entries[4]?.room).toBe('');
  });

  it('treats legacy numeric slots as 1-based periods unless the file uses slot 0', () => {
    const oneBased = parseRoutineFile(`
duration: 50
days: Sun, Mon, Tue, Wed, Thu

Sun | 4+2 | CSE 3110 | Digital System Design Lab | lab | 7B01
Sun | 8 | HUM 3131 | Environment and Sustainable Computing | theory | 7A06
Tue | 1+2 | CSE 3104 | Database Lab | lab | 7B08
`);
    expect(oneBased.entries[0]).toMatchObject({ dayOfWeek: 0, startSlot: 3, spanSlots: 2 });
    expect(oneBased.entries[1]).toMatchObject({ dayOfWeek: 0, startSlot: 7, spanSlots: 1 });
    expect(oneBased.entries[2]).toMatchObject({ dayOfWeek: 2, startSlot: 0, spanSlots: 2 });

    const zeroBased = parseRoutineFile(`
duration: 50
days: Sun, Mon, Tue, Wed, Thu

Sun | 0 | CSE 3101 | Mathematical Analysis | theory | 7A06
Sun | 4+2 | CSE 3110 | Digital System Design Lab | lab | 7B01
`);
    expect(zeroBased.entries[0]).toMatchObject({ dayOfWeek: 0, startSlot: 0, spanSlots: 1 });
    expect(zeroBased.entries[1]).toMatchObject({ dayOfWeek: 0, startSlot: 4, spanSlots: 2 });
  });

  it('keeps consecutive separate cells of the same course as distinct entries', () => {
    const sample = `
duration: 50
lab_slots: 2
days: Sun, Mon, Tue, Wed, Thu

Sun | 01:50 PM - 02:40 PM | HUM 3115 | Economics and Accounting | theory | 7A06
Sun | 02:40 PM - 03:30 PM | HUM 3115 | Economics and Accounting | theory | 7A06
`;
    const parsed = parseRoutineFile(sample);
    expect(parsed.entries).toHaveLength(2);
    expect(parsed.entries[0]).toMatchObject({ startSlot: 7, spanSlots: 1, courseCode: 'HUM 3115' });
    expect(parsed.entries[1]).toMatchObject({ startSlot: 8, spanSlots: 1, courseCode: 'HUM 3115' });
  });

  it('parses clock time ranges into accurate startSlot and spanSlots', () => {
    const sample = `
duration: 50
lab_slots: 2
days: Sun, Mon, Tue, Wed, Thu

Tue | 08:50 AM - 10:30 AM | CSE 3104 | Database Lab | lab | 7B08
Thu | 12:10 PM - 02:40 PM | CSE 3110 | Digital System Design Lab | lab | 9A06
Sun | 03:30 PM - 04:20 PM | HUM 3131 | Environment and Sustainable Computing | theory | 7A06
`;
    const parsed = parseRoutineFile(sample);
    expect(parsed.entries[0]).toMatchObject({ dayOfWeek: 2, startSlot: 1, spanSlots: 2 });
    expect(parsed.entries[1]).toMatchObject({ dayOfWeek: 4, startSlot: 5, spanSlots: 3 });
    expect(parsed.entries[2]).toMatchObject({ dayOfWeek: 0, startSlot: 9, spanSlots: 1 });
  });

  it('rejects invalid .routine files and out-of-bounds entries', () => {
    expect(() => parseRoutineFile('# empty')).toThrow('No valid routine entries');
    expect(() => parseRoutineFile('duration: 10\nSun | 0 | CSE 101 | Intro | theory | R1')).toThrow(
      'Slot duration'
    );
    expect(() => parseRoutineFile('Fri | 0 | CSE 101 | Intro | theory | R1')).toThrow(
      'not active'
    );
  });
});
