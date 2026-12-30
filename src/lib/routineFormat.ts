import { parseHHMMToMinutes } from '@/lib/dates';
import {
  checkEntryPlacement,
  computeFixedWindowSlotCount,
  DAY_NAMES_SHORT,
  DEFAULT_ACTIVE_DAYS,
  DEFAULT_LAB_SPAN_SLOTS,
  ROUTINE_START_TIME,
} from '@/lib/routine';

export interface ParsedRoutineEntry {
  dayOfWeek: number;
  startSlot: number;
  spanSlots: number;
  stackOrder: 0 | 1;
  courseCode: string;
  courseName: string;
  courseType: 'theory' | 'lab';
  room: string;
}

export interface ParsedRoutine {
  slotCount: number;
  slotDurationMin: number;
  labSpanSlots: number;
  startTime: string;
  activeDays: number[];
  viewMode: 'vertical' | 'horizontal';
  showCourseTitle: boolean;
  entries: ParsedRoutineEntry[];
}

function parseClockMinutes(token: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(token.trim());
  if (!match) throw new Error(`Invalid time "${token}".`);
  let hours = Number.parseInt(match[1] ?? '', 10);
  const minutes = Number.parseInt(match[2] ?? '', 10);
  const meridiem = match[3]?.toLowerCase();
  if (minutes < 0 || minutes > 59 || hours < 0 || hours > 23) {
    throw new Error(`Invalid time "${token}".`);
  }
  if (meridiem) {
    if (hours < 1 || hours > 12) throw new Error(`Invalid 12-hour time "${token}".`);
    if (meridiem === 'am' && hours === 12) hours = 0;
    else if (meridiem === 'pm' && hours !== 12) hours += 12;
  }
  return hours * 60 + minutes;
}

function parseSlotField(
  slotStr: string,
  routineStartTime: string,
  slotDurationMin: number,
  oneBasedSlots: boolean
): { startSlot: number; spanSlots: number } {
  const clean = slotStr.trim();
  if (clean.includes(':')) {
    const [startRaw = '', endRaw] = clean.split('-').map((part) => part.trim());
    const baseMin = parseHHMMToMinutes(routineStartTime);
    const startMin = parseClockMinutes(startRaw);
    const startSlot = Math.round((startMin - baseMin) / slotDurationMin);
    if (!endRaw) return { startSlot, spanSlots: 1 };
    const endMin = parseClockMinutes(endRaw);
    const spanSlots = Math.max(1, Math.round((endMin - startMin) / slotDurationMin));
    return { startSlot, spanSlots };
  }

  const [startRaw = '', spanRaw = '1'] = clean.split('+');
  const parsedStart = Number.parseInt(startRaw.trim(), 10);
  const spanSlots = Number.parseInt(spanRaw.trim(), 10);
  if (!Number.isInteger(parsedStart) || !Number.isInteger(spanSlots)) {
    throw new Error(`Invalid slot "${slotStr}".`);
  }
  const startSlot = oneBasedSlots ? parsedStart - 1 : parsedStart;
  return { startSlot, spanSlots };
}

/** Parses a plain-text .routine file into validated routine settings and entries. */
export function parseRoutineFile(raw: string): ParsedRoutine {
  let slotDurationMin = 50;
  let labSpanSlots = DEFAULT_LAB_SPAN_SLOTS;
  let activeDays = [...DEFAULT_ACTIVE_DAYS];
  let viewMode: 'vertical' | 'horizontal' = 'vertical';
  let showCourseTitle = false;
  const rawEntries: string[][] = [];

  for (const line of raw.split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean || clean.startsWith('#') || clean.startsWith('```')) continue;

    if (clean.includes('|')) {
      rawEntries.push(clean.split('|').map((part) => part.trim()));
      continue;
    }

    const colonIndex = clean.indexOf(':');
    if (colonIndex === -1) continue;
    const key = clean.slice(0, colonIndex).trim().toLowerCase();
    const val = clean.slice(colonIndex + 1).trim().toLowerCase();

    if (key === 'duration') {
      const parsed = Number.parseInt(val, 10);
      if (!Number.isInteger(parsed) || parsed < 30 || parsed > 240) {
        throw new Error('Slot duration must be between 30 and 240 minutes.');
      }
      slotDurationMin = parsed;
    } else if (key === 'lab_slots') {
      const parsed = Number.parseInt(val, 10);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 6) {
        throw new Error('Lab slots must be between 1 and 6.');
      }
      labSpanSlots = parsed;
    } else if (key === 'days') {
      const parsedDays = val
        .split(',')
        .map((day) => DAY_NAMES_SHORT.findIndex((n) => n.toLowerCase() === day.trim()))
        .filter((day) => day >= 0);
      const uniqueDays = Array.from(new Set(parsedDays)).sort((a, b) => a - b);
      if (uniqueDays.length === 0) throw new Error('At least one valid active day is required.');
      activeDays = uniqueDays;
    } else if (key === 'view' && (val === 'vertical' || val === 'horizontal')) {
      viewMode = val;
    } else if (key === 'show_title') {
      showCourseTitle = val === 'true';
    }
  }

  const slotCount = computeFixedWindowSlotCount(slotDurationMin);
  const entries: ParsedRoutineEntry[] = [];

  // Legacy numeric slots are 1-based periods (1 = first column) unless the file
  // explicitly uses 0, which marks the older 0-based convention.
  const hasZeroSlot = rawEntries.some((parts) => {
    const slotStr = (parts[1] ?? '').trim();
    if (slotStr.includes(':')) return false;
    return Number.parseInt(slotStr.split('+')[0]?.trim() ?? '', 10) === 0;
  });
  const oneBasedSlots = !hasZeroSlot;

  for (const parts of rawEntries) {
    const [dayStr = '', slotStr = '', code = '', name = '', typeStr = 'theory', room = ''] = parts;
    const dayOfWeek = DAY_NAMES_SHORT.findIndex((n) => n.toLowerCase() === dayStr.toLowerCase());
    if (dayOfWeek < 0) throw new Error(`Invalid day "${dayStr}".`);

    const { startSlot, spanSlots } = parseSlotField(
      slotStr,
      ROUTINE_START_TIME,
      slotDurationMin,
      oneBasedSlots
    );

    const courseCode = code.trim();
    const courseName = name.trim() || courseCode;
    if (!courseName) throw new Error(`Missing course code or title on ${dayStr} slot ${startSlot}.`);

    const courseType: 'theory' | 'lab' =
      typeStr.trim().toLowerCase() === 'lab' ? 'lab' : 'theory';

    const check = checkEntryPlacement(
      { dayOfWeek, startSlot, spanSlots },
      entries,
      slotCount,
      activeDays
    );
    if (!check.ok) throw new Error(`${dayStr} slot ${startSlot}: ${check.reason}`);

    entries.push({
      dayOfWeek,
      startSlot,
      spanSlots,
      stackOrder: check.stackOrder,
      courseCode,
      courseName,
      courseType,
      room: room.trim(),
    });
  }

  if (entries.length === 0) {
    throw new Error('No valid routine entries found in the file.');
  }

  return {
    slotCount,
    slotDurationMin,
    labSpanSlots,
    startTime: ROUTINE_START_TIME,
    activeDays,
    viewMode,
    showCourseTitle,
    entries,
  };
}

/** Prompt copied by the user to ask an AI to convert a routine image into a .routine file. */
export const ROUTINE_AI_PROMPT = `You are converting a university class routine image into a .routine file for the Edumate app.

Before generating the file:
1. Inspect the routine image and list every lab group name shown in the grid or course table (e.g., B1, B2, A1 — do NOT assume names that are not in the image).
2. Ask me which lab group I belong to and wait for my reply.

Once I reply with my lab group:
- Transcribe the timetable row by row and time column by time column. Check every non-empty cell; do not skip cells.
- Include every theory class that applies to me (normally all theory classes).
- Include EVERY lab cell that belongs to my selected group: both labs labelled with my group (e.g., "(B1)") and combined labs that include my group (e.g., "(B1/B2)"). Exclude labs belonging only to other groups (e.g., "(B2)" when I chose B1).
- Do not skip a lab just because its code/title does not contain the word "Lab", or because its cell spans multiple columns. Use the course table to identify lab courses (low credit hours such as 0.75/1.5, or "Lab" in the title).
- Strip the group tag (such as "(B1)" or "(B1/B2)") from the course code, but keep the rest of the code.
- Output ONE line per timetable cell. If the same course appears in two consecutive separate cells (even with the same code, title, and room), output TWO separate lines with each cell's own start and end time. Never merge them and never drop the duplicate.
- Only use a multi-slot time range when the image actually has one merged cell spanning multiple columns (for example, a lab block). For a merged cell, use the first column's start time and the last column's end time.
- Leave Room blank after the last | if the cell has no room or says TBA.

Use this exact .routine format:

# Settings
duration: <minutes per time column from the image headers, e.g. 50>
lab_slots: <usual lab length in slots, e.g. 2 when a lab spans two 50-minute columns>
days: <comma-separated active days present in the grid, from Sun, Mon, Tue, Wed, Thu, Fri, Sat>
view: vertical
show_title: false

# Entries: Day | TimeRange | Code | Title | Type | Room
# - TimeRange: exact start and end time from the column headers, e.g. "08:50 AM - 10:30 AM"
# - Code: course code without the group tag, e.g. "CSE 3104"
# - Title: full course title from the course table
# - Type: "theory" or "lab" based on the course table (lab courses typically have 0.75/1.5 credits or "Lab" in the title)
# - Room: room code from the cell, or blank if TBA/unknown

Example:
duration: 50
lab_slots: 2
days: Sun, Mon, Tue, Wed, Thu
view: vertical
show_title: false

Sun | 11:20 AM - 01:00 PM | CSE 3100 | Software Development-IV | lab | 7B01
Sun | 01:50 PM - 02:40 PM | HUM 3115 | Economics and Accounting | theory | 7A06
Sun | 02:40 PM - 03:30 PM | HUM 3115 | Economics and Accounting | theory | 7A06
Mon | 11:20 AM - 01:00 PM | CSE 3118 | Microprocessors and Microcontrollers Lab | lab | 7B07

Before returning the answer, verify:
- Every non-empty cell that applies to my selected lab group has exactly one line.
- Two consecutive cells for the same course have two separate lines, not one.
- Every lab for my group (including combined group labs) is included.
- duration, lab_slots, and days match the image.

Return ONLY the routine text inside a single code block once I answer my lab group.`;
