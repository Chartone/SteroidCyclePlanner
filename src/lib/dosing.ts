// Dosing pattern resolution: turns a schedule selection (preset or custom)
// into a repeating period with explicit dose offsets in days.

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WEEKLY_SCHEDULE = '2.333333333333333';

export interface DosingEntry {
  schedule: string;
  customDoses?: number;
  customEvery?: number;
  customUnit?: 'hours' | 'days' | 'weeks';
  doseTimes?: number[]; // hours of the day
  doseDays?: number[]; // weekday indexes, 0 = Sunday
}

export interface DosingPattern {
  periodDays: number;
  offsets: number[]; // sorted, days inside the period
}

export interface DosingDetail {
  timeCount: number; // how many time inputs to show
  dayCount: number; // how many weekday chips to show (0 = none)
  defaultTimes: number[];
}

export const isCustom = (entry: DosingEntry): boolean => entry.schedule === 'custom';

export function customPeriodDays(entry: DosingEntry): number {
  const unit = entry.customUnit ?? 'days';
  const unitDays = unit === 'hours' ? 1 / 24 : unit === 'days' ? 1 : 7;
  return Math.max((entry.customEvery ?? 1) * unitDays, 1 / 24);
}

export function dosingDetail(entry: DosingEntry): DosingDetail {
  if (isCustom(entry)) {
    const period = customPeriodDays(entry);
    const count = Math.max(1, entry.customDoses ?? 1);
    if (period < 1) {
      return { timeCount: 0, dayCount: 0, defaultTimes: [] };
    }
    if (Math.abs(period - 1) < 1e-9) {
      const timeCount = Math.min(count, 8);
      return {
        timeCount,
        dayCount: 0,
        defaultTimes: Array.from({ length: timeCount }, (_, k) => (k * 24) / count),
      };
    }
    if (Math.abs(period - 7) < 1e-9) {
      return { timeCount: 1, dayCount: Math.min(count, 7), defaultTimes: [12.5] };
    }
    return { timeCount: 1, dayCount: 1, defaultTimes: [12.5] };
  }

  const s = parseFloat(entry.schedule);
  if (!Number.isFinite(s) || s <= 0) return { timeCount: 0, dayCount: 0, defaultTimes: [] };
  if (s < 1) {
    const count = Math.round(1 / s);
    const defaultTimes =
      entry.schedule === '0.333'
        ? [0, 8, 16]
        : entry.schedule === '0.25'
          ? [0, 6, 12, 18]
          : Array.from({ length: count }, (_, k) => (k * 24) / count);
    return { timeCount: count, dayCount: 0, defaultTimes };
  }
  if (s === 1) return { timeCount: 1, dayCount: 0, defaultTimes: [12.5] };
  if (entry.schedule === WEEKLY_SCHEDULE) return { timeCount: 1, dayCount: 3, defaultTimes: [12.5] };
  return { timeCount: 1, dayCount: 1, defaultTimes: [12.5] };
}

export function effectiveTimes(entry: DosingEntry): number[] {
  const detail = dosingDetail(entry);
  const explicit = entry.doseTimes ?? [];
  return Array.from({ length: detail.timeCount }, (_, i) => explicit[i] ?? detail.defaultTimes[i] ?? 0);
}

export function effectiveDays(entry: DosingEntry, startWeekday: number): number[] {
  const detail = dosingDetail(entry);
  if (!detail.dayCount) return [];
  const explicit = entry.doseDays ?? [];
  if (explicit.length >= detail.dayCount) return explicit.slice(0, detail.dayCount);

  if (isCustom(entry)) {
    const period = customPeriodDays(entry);
    if (Math.abs(period - 7) < 1e-9) {
      return Array.from(
        { length: detail.dayCount },
        (_, k) => (startWeekday + Math.floor((k * 7) / detail.dayCount)) % 7,
      );
    }
    return [startWeekday];
  }

  if (entry.schedule === WEEKLY_SCHEDULE) {
    return [0, 2, 4].map((offset) => (startWeekday + offset) % 7);
  }
  return [startWeekday];
}

export function resolveDosing(entry: DosingEntry, startDate: Date): DosingPattern {
  const startWeekday = startDate.getUTCDay();
  const times = effectiveTimes(entry);
  const days = effectiveDays(entry, startWeekday);
  const time = (times[0] ?? 0) / 24;
  const delta = (day: number): number => (day - startWeekday + 7) % 7;

  if (isCustom(entry)) {
    const period = customPeriodDays(entry);
    const count = Math.max(1, entry.customDoses ?? 1);

    if (period < 1) {
      const offsets = Array.from({ length: count }, (_, k) => (k * period) / count);
      return { periodDays: period, offsets };
    }

    if (Math.abs(period - 1) < 1e-9) {
      const offsets = times
        .slice(0, count)
        .map((hours) => hours / 24)
        .sort((a, b) => a - b);
      return { periodDays: 1, offsets: offsets.length ? offsets : [0] };
    }

    if (Math.abs(period - 7) < 1e-9) {
      const deltas = days.map(delta).sort((a, b) => a - b);
      return { periodDays: 7, offsets: deltas.map((d) => d + time) };
    }

    const shift = days.length ? delta(days[0]) + time : time;
    const offsets = Array.from(
      { length: count },
      (_, k) => (shift + (k * period) / count) % period,
    ).sort((a, b) => a - b);
    return { periodDays: period, offsets };
  }

  const s = parseFloat(entry.schedule);
  if (!Number.isFinite(s) || s <= 0) return { periodDays: 1, offsets: [0] };

  if (s < 1) {
    const offsets = times
      .map((hours) => hours / 24)
      .sort((a, b) => a - b);
    return { periodDays: 1, offsets: offsets.length ? offsets : [0] };
  }

  if (entry.schedule === WEEKLY_SCHEDULE) {
    const deltas = (days.length ? days : [startWeekday]).map(delta).sort((a, b) => a - b);
    return { periodDays: 7, offsets: deltas.map((d) => d + time) };
  }

  if (Number.isInteger(s)) {
    const shift = (days.length ? delta(days[0]) : 0) + time;
    return { periodDays: s, offsets: [shift] };
  }

  // half-day stepping schedules (for example every 3.5 days) repeat weekly
  const shift = (days.length ? delta(days[0]) : 0) + time;
  return { periodDays: 7, offsets: [shift, shift + 3.5].sort((a, b) => a - b) };
}
