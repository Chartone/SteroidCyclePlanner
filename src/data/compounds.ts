// Compound catalog with pharmacokinetic parameters (half-life, tmax, cmax, bioavailability in days).
// Values mirror the effective parameters used by the public steroidplotter.com calculator.

export interface PkParams {
  half?: number;
  cmax?: number;
  tmax?: number;
  bioavailability?: number;
  multiplier?: number;
}

export interface CompoundForm {
  key: string;
  name: string;
  pk: PkParams;
}

export interface Compound {
  name: string;
  pk: PkParams;
  forms: CompoundForm[];
}

export type CategoryKey = 'steroids' | 'peptides' | 'pharma' | 'sarms';

export const categories: { key: CategoryKey; label: string }[] = [
  { key: 'steroids', label: 'Anabolic Steroids/Hormones' },
  { key: 'peptides', label: 'Peptides' },
  { key: 'pharma', label: 'Pharmaceuticals/Chemicals' },
  { key: 'sarms', label: 'SARMs' },
];

const f = (key: string, name: string, pk: PkParams): CompoundForm => ({ key, name, pk });

export const compounds: Record<CategoryKey, Record<string, Compound>> = {
  steroids: {
    testosterone: {
      name: 'Testosterone',
      pk: {},
      forms: [
        f('enanthate', 'Enanthate', { half: 7.19, cmax: 11.3095, tmax: 1.3875, bioavailability: 0.72, multiplier: 0.33 }),
        f('cypionate', 'Cypionate', { half: 6.9, cmax: 5.56, tmax: 4.5, bioavailability: 0.69, multiplier: 0.6 }),
        f('propionate', 'Propionate', { half: 1.0375, cmax: 26, tmax: 1.0625, bioavailability: 0.84 }),
        f('undecanoate', 'Undecanoate (Castor Oil)', { half: 33.9, cmax: 1.187, tmax: 10, bioavailability: 0.65 }),
        f('undecanoate-mct', 'Undecanoate (MCT Oil)', { half: 20, cmax: 1.85, tmax: 8.5 }),
        f('undecanoate (Nebido)', 'Undecanoate (Nebido)', { half: 53, cmax: 0.995049, tmax: 10.5, bioavailability: 0.65, multiplier: 0.95 }),
        f('undecanoate (Oral)', 'Undecanoate (Oral)', { half: 0.7666666667, cmax: 2.4876225, tmax: 0.2041666667, bioavailability: 0.0683, multiplier: 0.7583841 }),
        f('phenylpropionate', 'Phenylpropionate', { half: 2.5, bioavailability: 0.69 }),
        f('isocaproate', 'Isocaproate', { half: 3.1, bioavailability: 0.75, multiplier: 0.6 }),
        f('suspension', 'Suspension', { half: 1.375, cmax: 5.067, tmax: 0.25, bioavailability: 1, multiplier: 6 }),
        f('decanoate', 'Decanoate', { half: 5.6, bioavailability: 0.65 }),
        f('Gel (Testogel/Androgel)', 'Gel (Testogel/Androgel)', { half: 2.983333333, cmax: 4.44, tmax: 0.4166666667 }),
        f('Test Base (Sublingual)', 'Test Base (Sublingual)', { half: 0.02569444444, cmax: 1132, tmax: 0.009722222222 }),
      ],
    },
    anadrol: { name: 'Anadrol (Oxymetholone)', pk: { half: 0.3326388, cmax: 37.6, tmax: 0.1458333, bioavailability: 0.95 }, forms: [] },
    anavar: { name: 'Anavar (Oxandrolone)', pk: { half: 0.2791666, cmax: 676, tmax: 0.06666667, bioavailability: 0.625, multiplier: 0.3 }, forms: [] },
    dianabol: { name: 'Dianabol (Metandienone)', pk: { half: 0.21875, bioavailability: 0.95, multiplier: 10 }, forms: [] },
    boldenone: {
      name: 'Boldenone',
      pk: {},
      forms: [
        f('undecylenate', 'Undecylenate (Equipoise)', { half: 5.125, cmax: 1.098, tmax: 6, bioavailability: 0.63 }),
        f('cypionate', 'Cypionate', { half: 6.9, cmax: 5.56, tmax: 4.5, bioavailability: 0.69, multiplier: 0.6 }),
      ],
    },
    dhb: { name: 'Dihydroboldenone (DHB)', pk: { half: 9, bioavailability: 1, multiplier: 0.7 }, forms: [] },
    estradiol: {
      name: 'Estradiol (Estrogen)',
      pk: {},
      forms: [
        f('Topical (EstroGel)', 'Topical (EstroGel)', { half: 1.5, cmax: 2.16558, tmax: 0.1666666667, bioavailability: 0.616 }),
        f('Injectable (Cypionate)', 'Injectable (Cypionate)', { half: 3.735416667, cmax: 2.8, tmax: 0.70125 }),
        f('Injectable (Valerate)', 'Injectable (Valerate)', { half: 3.5, bioavailability: 1, multiplier: 0.45 }),
      ],
    },
    halotestin: { name: 'Halotestin (Fluoxymesterone)', pk: { half: 0.083333, cmax: 800, tmax: 0.075, bioavailability: 0.57 }, forms: [] },
    masteron: {
      name: 'Masteron (Drostanolone)',
      pk: {},
      forms: [
        f('propionate', 'Propionate', { half: 2, bioavailability: 0.84 }),
        f('enanthate', 'Enanthate', { half: 4.5, bioavailability: 0.73 }),
      ],
    },
    mesterolone: { name: 'Mesterolone (Proviron)', pk: { half: 0.5208333333, cmax: 12.4, tmax: 0.06666666667, bioavailability: 0.03 }, forms: [] },
    nandrolone: {
      name: 'Nandrolone (Deca/NPP)',
      pk: {},
      forms: [
        f('phenylpropionate', 'Phenylpropionate', { half: 2.4, cmax: 8.91465, tmax: 1, bioavailability: 0.67 }),
        f('decanoate', 'Decanoate', { half: 10.2, cmax: 3.99, tmax: 1.833, bioavailability: 0.73 }),
      ],
    },
    primobolan: {
      name: 'Primobolan (Metenolone)',
      pk: {},
      forms: [
        f('oral', 'Oral', { half: 0.2083, bioavailability: 0.88 }),
        f('injectable', 'Injectable', { half: 10.5, bioavailability: 0.73, multiplier: 0.5 }),
      ],
    },
    progesterone: {
      name: 'Progesterone',
      pk: {},
      forms: [
        f('oral', 'Oral', { half: 0.9491666667, cmax: 169.53, tmax: 0.0625, multiplier: 0.06 }),
        f('vaginal', 'Vaginal', { half: 0.8608333333, cmax: 12.3, tmax: 0.25 }),
      ],
    },
    superdrol: { name: 'Superdrol (Methasterone)', pk: { half: 0.4166667, bioavailability: 0.5, multiplier: 20 }, forms: [] },
    t3: { name: 'T3 (Triiodothyronine)', pk: { half: 0.9183333333, cmax: 6.92, tmax: 0.1041666667 }, forms: [] },
    trenbolone: {
      name: 'Trenbolone',
      pk: {},
      forms: [
        f('acetate', 'Acetate', { half: 1.5, bioavailability: 0.87 }),
        f('enanthate', 'Enanthate', { half: 11, bioavailability: 0.71 }),
        f('hexahydrobenzylcarbonate', 'Hexahydrobenzylcarbonate', { half: 8, bioavailability: 0.66 }),
      ],
    },
    trestolone: { name: 'Trestolone Acetate (MENT)', pk: { half: 0.1555555556, bioavailability: 0.87 }, forms: [] },
    turinabol: { name: 'Turinabol (4-Chlorodehydromethyltestosterone)', pk: { half: 0.666667, bioavailability: 1, multiplier: 7 }, forms: [] },
    winstrol: {
      name: 'Winstrol (Stanozolol)',
      pk: {},
      forms: [
        f('oral', 'Oral', { half: 0.375, bioavailability: 1, multiplier: 5 }),
        f('injectable', 'Injectable', { half: 3.42, cmax: 8.12, tmax: 7, bioavailability: 1, multiplier: 1.3 }),
      ],
    },
  },
  peptides: {
    hcg: { name: 'HCG (100 IU ≈ 0.01 mg / 10 μg)', pk: { half: 1.9625, cmax: 2072, tmax: 1, bioavailability: 0.45 }, forms: [] },
    hgh: { name: 'Human Growth Hormone (HGH) (1mg ≈ 3 IU)', pk: { half: 0.1722222222, cmax: 622.9, tmax: 0.22083333, bioavailability: 0.63 }, forms: [] },
    semaglutide: {
      name: 'Semaglutide (Ozempic/Wegovy/Rybelsus)',
      pk: {},
      forms: [
        f('Injections (Ozempic/Wegovy)', 'Injections (Ozempic/Wegovy)', { half: 6.5, cmax: 2879.1, tmax: 1.25, bioavailability: 0.89 }),
        f('Oral (Rybelsus)', 'Oral (Rybelsus)', { half: 0.54, cmax: 232.38, tmax: 0.059027778, bioavailability: 0.008, multiplier: 1.5 }),
      ],
    },
    tirzepatide: { name: 'Tirzepatide (Mounjaro)', pk: { half: 4.8625, cmax: 5826.67, tmax: 1.5, bioavailability: 0.8 }, forms: [] },
    retatrutide: { name: 'Retatrutide', pk: { half: 6.1388888, cmax: 11495.37037, tmax: 1.681944458, bioavailability: 0.8 }, forms: [] },
    mazdutide: { name: 'Mazdutide', pk: { half: 18.1, cmax: 7348.3333, tmax: 3.01458 }, forms: [] },
  },
  pharma: {
    arimidex: { name: 'Arimidex (Anastrozole)', pk: { half: 1.95, cmax: 3930, tmax: 0.04166666667, bioavailability: 0.8 }, forms: [] },
    aromasin: { name: 'Aromasin (Exemestane)', pk: { half: 0.945833333, cmax: 57.6, tmax: 0.059375, bioavailability: 0.05 }, forms: [] },
    cabergoline: { name: 'Cabergoline', pk: { half: 3.58, cmax: 4.03, tmax: 0.083, bioavailability: 0.465 }, forms: [] },
    clenbuterol: { name: 'Clenbuterol (Oral)', pk: { half: 1.106666667, cmax: 0.333, tmax: 0.1083333333 }, forms: [] },
    clomid: { name: 'Clomid', pk: { half: 5, cmax: 40, tmax: 0.2083333333, bioavailability: 0.95 }, forms: [] },
    dnp: { name: 'DNP (2,4-Dinitrophenol)', pk: { half: 3.69916, cmax: 0.04166666667, tmax: 0.009411764706, bioavailability: 1 }, forms: [] },
    letrozole: { name: 'Letrozole', pk: { half: 1.389583333, cmax: 45.684, tmax: 0.0775 }, forms: [] },
    nebivolol: { name: 'Nebivolol', pk: { half: 0.7054166667, cmax: 11.6, tmax: 0.1295833333, bioavailability: 0.54 }, forms: [] },
    nolvadex: { name: 'Nolvadex (Tamoxifen)', pk: { half: 1.975, cmax: 200, tmax: 0.3441666667, bioavailability: 0.15 }, forms: [] },
    tadalafil: { name: 'Tadalafil (Cialis)', pk: { half: 0.7083333333, cmax: 1725, tmax: 0.1041666667 }, forms: [] },
    telmistartan: { name: 'Telmistartan', pk: { half: 0.9708333333, cmax: 770.0625, tmax: 0.07083333333, bioavailability: 0.43 }, forms: [] },
  },
  sarms: {
    ostarine: { name: 'Ostarine (MK-2866 / Enobosarm)', pk: { half: 1, bioavailability: 1, multiplier: 15 }, forms: [] },
    ligandrol: { name: 'Ligandrol (LGD-4033)', pk: { half: 1.25, cmax: 498, tmax: 0.128205128 }, forms: [] },
    andarine: { name: 'Andarine (S4)', pk: { half: 0.1625, cmax: 513.45, tmax: 0.03055555556 }, forms: [] },
    testolone: { name: 'Testolone (RAD-140)', pk: { half: 1.8625, cmax: 447, tmax: 0.25 }, forms: [] },
    cardarine: { name: 'Cardarine (GW-501516)', pk: { half: 0.8333333333, bioavailability: 1, multiplier: 11 }, forms: [] },
    s23: { name: 'S-23', pk: { half: 0.1666666667, bioavailability: 1, multiplier: 55 }, forms: [] },
  },
};

export const steroidGroups: Record<string, string[]> = {
  Testosterone: ['testosterone'],
  'DHT Derivatives': ['anadrol', 'anavar', 'masteron', 'primobolan', 'winstrol'],
  '19-Nors': ['nandrolone', 'trenbolone', 'trestolone'],
  'Oral Methylated Steroids': ['dianabol', 'halotestin', 'superdrol', 'turinabol'],
  'Other Anabolic Steroids': ['dhb', 'boldenone', 'mesterolone'],
  'Other Hormones': ['estradiol', 'progesterone', 't3'],
};

export const pharmaGroups: Record<string, string[]> = {
  'Aromatase Inhibitors (AIs)': ['arimidex', 'aromasin', 'letrozole'],
  'Selective Estrogen Receptor Modulators (SERMs)': ['clomid', 'nolvadex'],
  'Prolactin Inhibitors': ['cabergoline'],
  'Blood Pressure': ['nebivolol', 'telmistartan'],
  'Other Pharmaceuticals': ['clenbuterol', 'dnp', 'tadalafil'],
};

export const scheduleOptions: { value: string; label: string }[] = [
  { value: '0.25', label: '4 times per day' },
  { value: '0.333', label: '3 times per day' },
  { value: '0.5', label: '2 times per day' },
  { value: '1', label: 'Every day' },
  { value: '2', label: 'Every other day' },
  { value: '2.333333333333333', label: '3 times per week' },
  { value: '3', label: 'Every 3 days' },
  { value: '3.5', label: 'Every 3.5 days' },
  { value: '4', label: 'Every 4 days' },
  { value: '5', label: 'Every 5 days' },
  { value: '6', label: 'Every 6 days' },
  { value: '7', label: 'Every 7 days' },
  { value: '8', label: 'Every 8 days' },
  { value: '9', label: 'Every 9 days' },
  { value: '10', label: 'Every 10 days' },
  { value: '11', label: 'Every 11 days' },
  { value: '12', label: 'Every 12 days' },
  { value: '13', label: 'Every 13 days' },
  { value: '14', label: 'Every 14 days' },
  { value: '15', label: 'Every 15 days' },
  { value: '16', label: 'Every 16 days' },
  { value: '17', label: 'Every 17 days' },
  { value: '18', label: 'Every 18 days' },
  { value: '19', label: 'Every 19 days' },
  { value: '20', label: 'Every 20 days' },
  { value: '21', label: 'Every 21 days' },
  { value: '28', label: 'Every 4 weeks' },
  { value: '35', label: 'Every 5 weeks' },
  { value: '42', label: 'Every 6 weeks' },
  { value: '49', label: 'Every 7 weeks' },
  { value: '56', label: 'Every 8 weeks' },
  { value: '63', label: 'Every 9 weeks' },
  { value: '70', label: 'Every 10 weeks' },
  { value: '77', label: 'Every 11 weeks' },
  { value: '84', label: 'Every 12 weeks' },
];

export const lengthOptions: number[] = [
  ...Array.from({ length: 52 }, (_, i) => i + 1),
  104,
];

export function getCompound(category: CategoryKey, key: string): Compound | undefined {
  return compounds[category]?.[key];
}

export function resolvePk(category: CategoryKey, compoundKey: string, formKey: string): PkParams {
  const compound = getCompound(category, compoundKey);
  if (!compound) return {};
  const form = compound.forms.find((item) => item.key === formKey);
  return form ? form.pk : compound.pk;
}

export function compoundDisplayName(category: CategoryKey, compoundKey: string, formKey: string): string {
  const compound = getCompound(category, compoundKey);
  if (!compound) return compoundKey;
  const form = compound.forms.find((item) => item.key === formKey);
  return form && form.name !== '-' ? `${compound.name} (${form.name})` : compound.name;
}
