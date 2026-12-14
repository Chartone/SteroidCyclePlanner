// Calculator math shared by the tool pages.

export type TestosteroneUnit = 'ng/dl' | 'nmol/l' | 'pg/ml' | 'ng/ml';

export const conversionFactors: Record<TestosteroneUnit, Partial<Record<TestosteroneUnit, number>>> = {
  'ng/dl': { 'nmol/l': 0.0347, 'pg/ml': 100, 'ng/ml': 0.1 },
  'nmol/l': { 'ng/dl': 28.842, 'pg/ml': 288.42, 'ng/ml': 0.288 },
  'pg/ml': { 'ng/dl': 0.01, 'nmol/l': 0.00347, 'ng/ml': 0.001 },
  'ng/ml': { 'ng/dl': 10, 'nmol/l': 3.467, 'pg/ml': 1000 },
};

export function convertTestosterone(value: number, from: TestosteroneUnit, to: TestosteroneUnit): number {
  if (from === to) return value;
  const factor = conversionFactors[from][to];
  return factor === undefined ? value : value * factor;
}

export interface FreeTestosteroneInput {
  albumin: number;
  albuminUnit: 'g/dL' | 'g/L';
  shbg: number; // nmol/L
  totalTestosterone: number;
  testosteroneUnit: TestosteroneUnit;
}

export interface FreeTestosteroneResult {
  free: number;
  freePercent: number;
  bioavailable: number;
  bioavailablePercent: number;
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

export function calculateFreeTestosterone(input: FreeTestosteroneInput): FreeTestosteroneResult | null {
  let { albumin, shbg, totalTestosterone } = input;
  if (!albumin || !shbg || !totalTestosterone) return null;

  if (input.testosteroneUnit === 'ng/ml') totalTestosterone *= 100;
  else if (input.testosteroneUnit === 'nmol/l') totalTestosterone *= 28.84;
  else if (input.testosteroneUnit === 'pg/ml') totalTestosterone *= 0.01;

  const adjustedTestosterone = (totalTestosterone / 2.8) * 1e-10;
  shbg = shbg / 10;
  const adjustedShbg = shbg * 1e-8;
  if (input.albuminUnit === 'g/L') albumin = albumin / 10;

  const constant = 1e9;
  const binding = (3.6e4 * albumin * (1.45 * 0.0001)) + 1;
  const coefficientA = binding * constant;
  const coefficientB = constant * (adjustedShbg - adjustedTestosterone) + binding;
  const coefficientC = -adjustedTestosterone;

  const discriminant = Math.sqrt(coefficientB * coefficientB - 4 * coefficientA * coefficientC);
  const free = (-coefficientB + discriminant) / (2 * coefficientA);
  const freePercent = (free * 100) / adjustedTestosterone;
  let freeConcentration = (freePercent / 100) * totalTestosterone;
  let bioavailable = freeConcentration * binding;
  const bioavailablePercent = (bioavailable * 100) / totalTestosterone;

  if (input.testosteroneUnit === 'ng/ml') {
    freeConcentration /= 100;
    bioavailable /= 100;
  } else if (input.testosteroneUnit === 'nmol/l') {
    freeConcentration *= 0.0347;
    bioavailable *= 0.0347;
  }

  return {
    free: round2(freeConcentration),
    freePercent: round2(freePercent),
    bioavailable: round2(bioavailable),
    bioavailablePercent: round2(bioavailablePercent),
  };
}

export interface DeficitInput {
  weight: number;
  unit: 'imperial' | 'metric';
  tdee: number;
  currentBodyFat: number;
  targetBodyFat: number;
  weeks: number;
  gender: 'male' | 'female';
}

export interface DeficitResult {
  weightLbs: number;
  targetWeight: number;
  currentLeanMass: number;
  totalWeightLoss: number;
  totalFatLoss: number;
  weeklyLoss: number;
  adjustedDeficit: number;
  dailyCalories: number;
  deficitPercent: number;
  warnings: string[];
  macros: { protein: number; carbs: number; fats: number };
}

export function calculateDeficit(input: DeficitInput): DeficitResult | null {
  const { weight, tdee, currentBodyFat, targetBodyFat, weeks, gender, unit } = input;
  if (!weight || !tdee || !currentBodyFat || !targetBodyFat || !weeks) return null;

  const weightLbs = unit === 'metric' ? weight * 2.20462 : weight;
  const currentFatMass = weightLbs * (currentBodyFat / 100);
  const currentLeanMass = weightLbs - currentFatMass;
  const targetWeight = currentLeanMass / (1 - targetBodyFat / 100);
  const targetFatMass = targetWeight * (targetBodyFat / 100);
  const totalWeightLoss = weightLbs - targetWeight;
  const totalFatLoss = currentFatMass - targetFatMass;
  const weeklyLoss = totalWeightLoss / weeks;

  const baseDeficit = (weeklyLoss * 3500) / 7;
  const avgTdeeReduction = (totalWeightLoss * 15) / 2;
  const adjustedDeficit = baseDeficit + avgTdeeReduction / (weeks * 7);
  const dailyCalories = tdee - adjustedDeficit;
  const deficitPercent = (adjustedDeficit / tdee) * 100;

  const warnings: string[] = [];
  if (adjustedDeficit > 1000)
    warnings.push(`Your calculated deficit (${Math.round(adjustedDeficit)} cal/day) is very aggressive. Consider a longer timeframe.`);
  if (deficitPercent > 25)
    warnings.push(`Your deficit is ${Math.round(deficitPercent)}% of your TDEE. Deficits over 25% can lead to muscle loss and metabolic slowdown.`);
  if (weeklyLoss > 2) {
    const shown = unit === 'metric' ? weeklyLoss / 2.20462 : weeklyLoss;
    warnings.push(`Your weekly loss rate (${shown.toFixed(1)} ${unit === 'metric' ? 'kg' : 'lbs'}) is very high. 1-2 lbs/week is recommended for muscle retention.`);
  }
  const floor = gender === 'male' ? 5 : 12;
  if (targetBodyFat < floor)
    warnings.push('Your target body fat percentage may be unsustainably low and could pose health risks.');

  const protein = currentLeanMass;
  const proteinCalories = protein * 4;
  const fatCalories = dailyCalories * 0.25;
  const fatGrams = fatCalories / 9;
  const carbCalories = dailyCalories - proteinCalories - fatCalories;
  const carbGrams = carbCalories / 4;

  return {
    weightLbs,
    targetWeight,
    currentLeanMass,
    totalWeightLoss,
    totalFatLoss,
    weeklyLoss,
    adjustedDeficit,
    dailyCalories,
    deficitPercent,
    warnings,
    macros: { protein: Math.round(protein), carbs: Math.round(carbGrams), fats: Math.round(fatGrams) },
  };
}
