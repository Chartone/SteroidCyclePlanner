import { describe, expect, it } from 'vitest';
import { buildSeries, buildTimeAxis, concentrationAt, type PlotEntry } from './pk';

const cypionate = { half: 6.9, cmax: 5.56, tmax: 4.5, bioavailability: 0.69, multiplier: 0.6 };
const dianabol = { half: 0.21875, bioavailability: 0.95, multiplier: 10 };

describe('concentrationAt', () => {
  it('peaks at dose * cmax at tmax when cmax data is present', () => {
    expect(concentrationAt(4.5, 100, cypionate)).toBeCloseTo(556 * 0.6, 6);
  });

  it('halves after one elimination half-life past the peak', () => {
    const peak = concentrationAt(4.5, 100, cypionate);
    const later = concentrationAt(4.5 + 6.9, 100, cypionate);
    expect(later).toBeCloseTo(peak / 2, 4);
  });

  it('uses first-order absorption when cmax is absent', () => {
    const peak = concentrationAt((0.21875 / 8) * 3, 10, dianabol);
    expect(peak).toBeCloseTo(10 * 0.875 * 0.95 * 140, 6);
  });

  it('applies the blood level adjustment as a percentage', () => {
    const base = concentrationAt(2, 100, cypionate, 0);
    const raised = concentrationAt(2, 100, cypionate, 50);
    expect(raised).toBeCloseTo(base * 1.5, 8);
  });
});

describe('buildTimeAxis', () => {
  it('builds 24 samples per day', () => {
    expect(buildTimeAxis(2)).toHaveLength(14 * 24);
  });
});

const entry = (overrides: Partial<PlotEntry>): PlotEntry => ({
  category: 'steroids',
  compound: 'testosterone',
  form: 'cypionate',
  dose: 100,
  schedule: '7',
  from: 1,
  to: 4,
  offsetDays: 0,
  compare: false,
  bloodLevel: 0,
  ...overrides,
});

describe('buildSeries', () => {
  const startDate = new Date(Date.UTC(2024, 0, 1, 12));

  it('returns one series covering the whole time axis', () => {
    const series = buildSeries([entry({})], { lengthWeeks: 4, startDate });
    expect(series).toHaveLength(1);
    expect(series[0].data).toHaveLength(4 * 7 * 24);
    expect(series[0].data.every(([, value]) => Number.isFinite(value) && value >= 0)).toBe(true);
  });

  it('accumulates repeated doses above a single dose', () => {
    const oneWeek = buildSeries([entry({ to: 1 })], { lengthWeeks: 4, startDate });
    const fourWeeks = buildSeries([entry({ to: 4 })], { lengthWeeks: 4, startDate });
    const max = (data: [number, number][]) => Math.max(...data.map(([, v]) => v));
    expect(max(fourWeeks[0].data)).toBeGreaterThan(max(oneWeek[0].data));
  });

  it('aggregates different esters of the same compound in accumulate mode', () => {
    const series = buildSeries(
      [entry({}), entry({ form: 'enanthate' })],
      { lengthWeeks: 4, startDate },
    );
    expect(series).toHaveLength(1);
  });

  it('splits series in compare mode', () => {
    const series = buildSeries(
      [entry({ compare: true }), entry({ form: 'enanthate', compare: true })],
      { lengthWeeks: 4, startDate },
    );
    expect(series).toHaveLength(2);
    expect(series[0].name).toContain('100mg');
  });

  it('honors the dosing offset', () => {
    const noOffset = buildSeries([entry({})], { lengthWeeks: 2, startDate });
    const offset = buildSeries([entry({ offsetDays: 3 })], { lengthWeeks: 2, startDate });
    expect(offset[0].data[72][1]).toBe(0);
    expect(noOffset[0].data[72][1]).toBeGreaterThan(0);
  });
});
