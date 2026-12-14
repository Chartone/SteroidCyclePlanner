// Pharmacokinetic engine: one-compartment model with first-order absorption,
// repeated dosing superposition and 3-decimal accumulation, matching the
// effective behavior of the public steroidplotter.com calculator.

import { resolvePk, compoundDisplayName, getCompound, type CategoryKey, type PkParams } from '../data/compounds';
import { resolveDosing } from './dosing';

export const TIME_INTERVALS = 24;

const round3 = (value: number): number => +value.toFixed(3);

/** Single-dose concentration at time t (days). */
export function concentrationAt(
  tDays: number,
  dose: number,
  pk: PkParams,
  bloodLevelAdjustment = 0,
): number {
  const half = pk.half;
  let tmax = pk.tmax ?? null;
  const cmaxFor1mg = pk.cmax ?? null;
  let bioavailability = pk.bioavailability ?? null;
  let multiplier = pk.multiplier ?? 1;

  let remaining: number;

  if (cmaxFor1mg != null && tmax != null) {
    bioavailability = 1;
    const cmax = dose * cmaxFor1mg;
    const k = Math.log(2) / (half as number);
    if (tDays <= tmax) {
      remaining = (cmax / tmax) * tDays;
    } else {
      remaining = cmax * Math.exp(-k * (tDays - tmax));
    }
  } else {
    multiplier *= 14;
    let absorptionHalf: number;
    if (tmax === null) {
      absorptionHalf = (half as number) / 8;
      tmax = absorptionHalf * 3;
    } else {
      absorptionHalf = tmax / 3;
    }
    const absorbedAtPeak = dose * (1 - Math.exp((-tmax * Math.log(2)) / absorptionHalf));
    if (tDays <= tmax) {
      remaining = dose * (1 - Math.exp((-tDays * Math.log(2)) / absorptionHalf));
    } else {
      remaining = absorbedAtPeak * Math.exp((-(tDays - tmax) * Math.log(2)) / (half as number));
    }
  }

  const adjustmentFactor = 1 + bloodLevelAdjustment / 100;
  return remaining * (bioavailability ?? 0) * multiplier * adjustmentFactor;
}

/** Time axis in days with 24 samples per day. */
export function buildTimeAxis(lengthWeeks: number): number[] {
  const days = lengthWeeks * 7;
  const axis: number[] = [];
  for (let day = 0; day < days; day++) {
    axis.push(day);
    for (let step = 1; step < TIME_INTERVALS; step++) {
      axis.push(day + step / TIME_INTERVALS);
    }
  }
  return axis;
}

export interface PlotEntry {
  category: CategoryKey;
  compound: string;
  form: string;
  dose: number;
  schedule: string;
  from: number;
  to: number;
  offsetDays: number;
  compare: boolean;
  bloodLevel: number;
  customDoses?: number;
  customEvery?: number;
  customUnit?: 'hours' | 'days' | 'weeks';
  doseTimes?: number[];
  doseDays?: number[];
}

export interface PlotSeries {
  name: string;
  data: [number, number][];
}

export interface BuildOptions {
  lengthWeeks: number;
  startDate: Date;
}

/**
 * Builds chart series exactly like the reference implementation:
 * each entry's single-dose curve is superposed onto every dosing time,
 * accumulating 3-decimal values into a shared buffer per compound.
 */
export function buildSeries(entries: PlotEntry[], options: BuildOptions): PlotSeries[] {
  const axis = buildTimeAxis(options.lengthWeeks);
  const isCompare = entries.every((entry) => entry.compare);
  const series: PlotSeries[] = [];
  const accumulated: string[] = [];
  const seriesIndex = new Map<string, number>();
  let sharedBuffer: number[] = new Array(axis.length).fill(0);

  const toChartData = (buffer: number[]): [number, number][] =>
    buffer.map((value, index) => {
      const time = options.startDate.getTime() + (index / TIME_INTERVALS) * 24 * 3600 * 1000;
      return [time, value];
    });

  for (const entry of entries) {
    const pk = resolvePk(entry.category, entry.compound, entry.form);
    const doseCurve = axis.map((t) => round3(concentrationAt(t, entry.dose, pk, entry.bloodLevel)));
    const startWeek = entry.from * 7 - 7;
    const spanDays = entry.to * 7 - startWeek;
    const pattern = resolveDosing(entry, options.startDate);

    const distribute = (target: number[]): void => {
      const limit = axis.length - startWeek * TIME_INTERVALS;
      for (let i = 0; i < limit; i++) {
        const contribution = doseCurve[i];
        let done = false;
        for (let cycleStart = 0; cycleStart < spanDays && !done; cycleStart += pattern.periodDays) {
          for (const offset of pattern.offsets) {
            const timeInDays = entry.offsetDays + cycleStart + offset;
            if (timeInDays >= spanDays) {
              done = true;
              break;
            }
            const index = i + Math.round(timeInDays * TIME_INTERVALS) + startWeek * TIME_INTERVALS;
            if (index >= axis.length) {
              done = true;
              break;
            }
            const temp = Number.isNaN(target[index]) ? 0 : target[index];
            const sum = contribution + temp;
            if (!Number.isNaN(sum)) target[index] = round3(sum);
          }
        }
      }
    };

    const displayName = compoundDisplayName(entry.category, entry.compound, entry.form);

    if (!isCompare && !entry.compare) {
      if (accumulated.includes(entry.compound)) {
        distribute(sharedBuffer);
        const index = seriesIndex.get(entry.compound);
        if (index !== undefined) series[index].data = toChartData(sharedBuffer);
      } else {
        accumulated.push(entry.compound);
        sharedBuffer = new Array(axis.length).fill(0);
        distribute(sharedBuffer);
        const baseName = getCompound(entry.category, entry.compound)?.name ?? entry.compound;
        seriesIndex.set(entry.compound, series.length);
        series.push({ name: baseName, data: toChartData(sharedBuffer) });
      }
    } else {
      const compareBuffer = new Array(axis.length).fill(0);
      distribute(compareBuffer);
      series.push({ name: `${displayName} (${entry.dose}mg)`, data: toChartData(compareBuffer) });
    }
  }

  return series;
}
