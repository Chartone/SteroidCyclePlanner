import { describe, expect, it } from 'vitest';
import {
  dosingDetail,
  effectiveDays,
  effectiveTimes,
  resolveDosing,
  type DosingEntry,
} from './dosing';

// Wednesday, Jan 3 2024 (UTC)
const WEDNESDAY = new Date(Date.UTC(2024, 0, 3, 12));
const MONDAY = new Date(Date.UTC(2024, 0, 1, 12));

const SPAN_DAYS = 28;

function legacyPositions(schedule: string, spanDays: number): number[] {
  const positions = new Set<number>();
  if (schedule === '2.333333333333333') {
    for (let day = 0; day < spanDays; day++) {
      if ([0, 2, 4].includes(day % 7)) positions.add(day * 24);
    }
  } else if (schedule === '0.333') {
    for (let day = 0; day < spanDays; day++) {
      for (const time of [0, 1 / 3, 2 / 3]) positions.add(Math.round(day * 24 + time * 24));
    }
  } else {
    const step = parseFloat(schedule) * 24;
    for (let y = 0; y < spanDays * 24; y += step) positions.add(Math.round(y));
  }
  return [...positions].sort((a, b) => a - b);
}

function patternPositions(entry: DosingEntry, startDate: Date, spanDays: number): number[] {
  const pattern = resolveDosing(entry, startDate);
  const positions = new Set<number>();
  for (let cycle = 0; cycle < spanDays; cycle += pattern.periodDays) {
    for (const offset of pattern.offsets) {
      const time = cycle + offset;
      if (time < spanDays) positions.add(Math.round(time * 24));
    }
  }
  return [...positions].sort((a, b) => a - b);
}

describe('legacy schedule equivalence', () => {
  const schedules = [
    '0.25',
    '0.333',
    '0.5',
    '1',
    '2',
    '2.333333333333333',
    '3',
    '3.5',
    '4',
    '7',
    '10',
    '28',
  ];

  it.each(schedules)('schedule %s keeps the original dose positions', (schedule) => {
    expect(patternPositions({ schedule, doseTimes: [0] }, WEDNESDAY, SPAN_DAYS)).toEqual(
      legacyPositions(schedule, SPAN_DAYS),
    );
  });

  it('defaults a single daily time to 12:30', () => {
    expect(dosingDetail({ schedule: '7' }).defaultTimes).toEqual([12.5]);
    expect(dosingDetail({ schedule: '1' }).defaultTimes).toEqual([12.5]);
    expect(effectiveTimes({ schedule: '7' })).toEqual([12.5]);
  });
});

describe('weekday anchoring', () => {
  it('derives 3x/week days from the real start weekday', () => {
    expect(effectiveDays({ schedule: '2.333333333333333' }, 3)).toEqual([3, 5, 0]);
    expect(
      resolveDosing({ schedule: '2.333333333333333', doseTimes: [0] }, WEDNESDAY).offsets,
    ).toEqual([0, 2, 4]);
  });

  it('shifts a weekly dose to the chosen weekday', () => {
    const pattern = resolveDosing({ schedule: '7', doseDays: [1], doseTimes: [0] }, WEDNESDAY);
    expect(pattern.periodDays).toBe(7);
    expect(pattern.offsets).toEqual([5]);
  });

  it('keeps weekly doses on the start weekday by default', () => {
    expect(resolveDosing({ schedule: '7', doseTimes: [0] }, WEDNESDAY).offsets).toEqual([0]);
  });
});

describe('custom schedules', () => {
  it('supports 3 doses every week on chosen days', () => {
    const pattern = resolveDosing(
      {
        schedule: 'custom',
        customDoses: 3,
        customEvery: 1,
        customUnit: 'weeks',
        doseDays: [1, 3, 5],
        doseTimes: [0],
      },
      MONDAY,
    );
    expect(pattern.periodDays).toBe(7);
    expect(pattern.offsets).toEqual([0, 2, 4]);
  });

  it('supports 4 doses every day at chosen times', () => {
    const pattern = resolveDosing(
      { schedule: 'custom', customDoses: 4, customEvery: 1, customUnit: 'days', doseTimes: [0, 6, 12, 18] },
      WEDNESDAY,
    );
    expect(pattern.periodDays).toBe(1);
    expect(pattern.offsets).toEqual([0, 0.25, 0.5, 0.75]);
  });

  it('supports an hourly period', () => {
    const pattern = resolveDosing(
      { schedule: 'custom', customDoses: 2, customEvery: 12, customUnit: 'hours' },
      WEDNESDAY,
    );
    expect(pattern.periodDays).toBe(0.5);
    expect(pattern.offsets).toEqual([0, 0.25]);
  });

  it('distributes doses evenly for multi-day periods', () => {
    const pattern = resolveDosing(
      { schedule: 'custom', customDoses: 3, customEvery: 2, customUnit: 'weeks' },
      WEDNESDAY,
    );
    expect(pattern.periodDays).toBe(14);
    expect(pattern.offsets).toHaveLength(3);
  });
});

describe('explicit times', () => {
  it('replaces the default times for a multiple-per-day schedule', () => {
    const pattern = resolveDosing({ schedule: '0.25', doseTimes: [8, 12, 20, 22] }, WEDNESDAY);
    expect(pattern.offsets).toEqual([8 / 24, 12 / 24, 20 / 24, 22 / 24]);
  });

  it('exposes how many controls to render', () => {
    expect(dosingDetail({ schedule: '0.25' })).toMatchObject({
      timeCount: 4,
      dayCount: 0,
      defaultTimes: [0, 6, 12, 18],
    });
    expect(dosingDetail({ schedule: '2.333333333333333' })).toMatchObject({
      timeCount: 1,
      dayCount: 3,
    });
    expect(dosingDetail({ schedule: '7' })).toMatchObject({ timeCount: 1, dayCount: 1 });
    expect(dosingDetail({ schedule: '1' })).toMatchObject({ timeCount: 1, dayCount: 0 });
  });
});
