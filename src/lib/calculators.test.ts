import { describe, expect, it } from 'vitest';
import { calculateDeficit, calculateFreeTestosterone, convertTestosterone } from './calculators';
import { compounds, resolvePk } from '../data/compounds';

describe('convertTestosterone', () => {
  it('converts nmol/l to ng/dl', () => {
    expect(convertTestosterone(100, 'nmol/l', 'ng/dl')).toBeCloseTo(2884.2, 4);
  });

  it('converts ng/dl back to nmol/l', () => {
    expect(convertTestosterone(100, 'ng/dl', 'nmol/l')).toBeCloseTo(3.47, 6);
  });

  it('keeps the value for the same unit', () => {
    expect(convertTestosterone(42, 'pg/ml', 'pg/ml')).toBe(42);
  });
});

describe('calculateFreeTestosterone', () => {
  it('computes free and bioavailable testosterone', () => {
    const result = calculateFreeTestosterone({
      albumin: 4.6,
      albuminUnit: 'g/dL',
      shbg: 30,
      totalTestosterone: 600,
      testosteroneUnit: 'ng/dl',
    });
    expect(result).not.toBeNull();
    expect(result!.free).toBe(13.22);
    expect(result!.freePercent).toBe(2.2);
    expect(result!.bioavailable).toBe(330.62);
    expect(result!.bioavailablePercent).toBe(55.1);
  });

  it('returns null when a required value is missing', () => {
    expect(
      calculateFreeTestosterone({
        albumin: 4.6,
        albuminUnit: 'g/dL',
        shbg: 30,
        totalTestosterone: 0,
        testosteroneUnit: 'ng/dl',
      }),
    ).toBeNull();
  });
});

describe('calculateDeficit', () => {
  it('computes the fat loss plan', () => {
    const result = calculateDeficit({
      weight: 200,
      unit: 'imperial',
      tdee: 3000,
      currentBodyFat: 25,
      targetBodyFat: 15,
      weeks: 12,
      gender: 'male',
    });
    expect(result).not.toBeNull();
    expect(Math.round(result!.adjustedDeficit)).toBe(982);
    expect(Math.round(result!.dailyCalories)).toBe(2018);
    expect(result!.weeklyLoss).toBeCloseTo(1.9608, 3);
    expect(result!.macros).toEqual({ protein: 150, carbs: 228, fats: 56 });
    expect(result!.warnings.length).toBeGreaterThan(0);
  });

  it('converts metric input to pounds internally', () => {
    const result = calculateDeficit({
      weight: 90.7185,
      unit: 'metric',
      tdee: 3000,
      currentBodyFat: 25,
      targetBodyFat: 15,
      weeks: 12,
      gender: 'male',
    });
    expect(result!.weightLbs).toBeCloseTo(200, 2);
  });

  it('returns null when a field is missing', () => {
    expect(
      calculateDeficit({
        weight: 200,
        unit: 'imperial',
        tdee: 0,
        currentBodyFat: 25,
        targetBodyFat: 15,
        weeks: 12,
        gender: 'male',
      }),
    ).toBeNull();
  });
});

describe('compound catalog', () => {
  it('has PK data for every listed form', () => {
    for (const [category, catalog] of Object.entries(compounds)) {
      for (const [key, compound] of Object.entries(catalog)) {
        for (const form of compound.forms) {
          const pk = resolvePk(category as keyof typeof compounds, key, form.key);
          expect(pk.half, `${category}/${key}/${form.key}`).toBeTypeOf('number');
        }
      }
    }
  });

  it('covers all four compound categories', () => {
    expect(Object.keys(compounds)).toEqual(['steroids', 'peptides', 'pharma', 'sarms']);
    expect(Object.keys(compounds.steroids)).toHaveLength(19);
    expect(Object.keys(compounds.peptides)).toHaveLength(6);
    expect(Object.keys(compounds.pharma)).toHaveLength(11);
    expect(Object.keys(compounds.sarms)).toHaveLength(6);
  });
});
