// URL state codec: same query-string grammar as steroidplotter.com
// (c1/m1/g1/o1/d1/f1/e1/q1/p1 per compound, plus l, t, a, x).

import type { CategoryKey } from '../data/compounds';

export interface CompoundEntry {
  id: string;
  category: CategoryKey | '-';
  compound: string;
  form: string;
  dose: string;
  schedule: string;
  from: number;
  to: number;
  offsetDays: number;
  compare: boolean;
  bloodLevel: number;
  customDoses: number;
  customEvery: number;
  customUnit: 'hours' | 'days' | 'weeks';
  doseTimes: number[];
  doseDays: number[];
}

export interface ProtocolState {
  name: string;
  author: string;
  lengthWeeks: number;
  startDate: string;
  dynamicDate: boolean;
  entries: CompoundEntry[];
}

let idCounter = 0;
export const newEntryId = (): string => `entry-${++idCounter}-${Math.random().toString(36).slice(2, 8)}`;

export const makeEntry = (overrides: Partial<CompoundEntry> = {}): CompoundEntry => ({
  id: newEntryId(),
  category: '-',
  compound: '-',
  form: '-',
  dose: '',
  schedule: '0',
  from: 1,
  to: 12,
  offsetDays: 0,
  compare: false,
  bloodLevel: 0,
  customDoses: 1,
  customEvery: 1,
  customUnit: 'days',
  doseTimes: [],
  doseDays: [],
  ...overrides,
});

export const todayIso = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

export const defaultProtocol = (): ProtocolState => ({
  name: '',
  author: '',
  lengthWeeks: 12,
  startDate: todayIso(),
  dynamicDate: true,
  entries: [makeEntry()],
});

const CATEGORY_KEYS: CategoryKey[] = ['steroids', 'peptides', 'pharma', 'sarms'];

const parseNumberList = (raw: string | null): number[] =>
  raw
    ? raw
        .split(',')
        .map((part) => parseFloat(part))
        .filter((value) => Number.isFinite(value))
    : [];

const parseUnit = (raw: string | null): 'hours' | 'days' | 'weeks' =>
  raw === 'hours' || raw === 'weeks' ? raw : 'days';

export function parseProtocolQuery(search: string): ProtocolState | null {
  const params = new URLSearchParams(search);
  if (![...params.keys()].some((key) => /^m\d+$/.test(key))) return null;

  const entries: CompoundEntry[] = [];
  let index = 1;
  while (params.has(`m${index}`)) {
    const categoryRaw = params.get(`c${index}`) ?? '-';
    const category = (CATEGORY_KEYS as string[]).includes(categoryRaw)
      ? (categoryRaw as CategoryKey)
      : '-';
    const formRaw = params.get(`g${index}`) ?? '-';
    const scheduleRaw = params.get(`q${index}`) ?? '0';
    const from = parseInt(params.get(`f${index}`) ?? '1', 10) || 1;
    const to = parseInt(params.get(`e${index}`) ?? String(from), 10) || from;
    entries.push(
      makeEntry({
        category,
        compound: params.get(`m${index}`) ?? '-',
        form: formRaw === 'null' || formRaw === '' ? '-' : formRaw,
        dose: params.get(`d${index}`) ?? '',
        schedule: scheduleRaw,
        from,
        to,
        offsetDays: parseInt(params.get(`o${index}`) ?? '0', 10) || 0,
        compare: params.get(`p${index}`) === 'true',
        customDoses: parseInt(params.get(`n${index}`) ?? '1', 10) || 1,
        customEvery: parseInt(params.get(`v${index}`) ?? '1', 10) || 1,
        customUnit: parseUnit(params.get(`u${index}`)),
        doseTimes: parseNumberList(params.get(`h${index}`)),
        doseDays: parseNumberList(params.get(`w${index}`)),
      }),
    );
    index++;
  }

  const length = parseInt(params.get('l') ?? '12', 10);
  const startDate = params.get('x');

  return {
    name: params.get('t') ?? '',
    author: params.get('a') ?? '',
    lengthWeeks: Number.isFinite(length) && length > 0 ? length : 12,
    startDate: startDate || todayIso(),
    dynamicDate: !startDate,
    entries: entries.length ? entries : [makeEntry()],
  };
}

export function serializeProtocol(state: ProtocolState): string {
  const parts: string[] = [];
  const put = (key: string, value: string | number | boolean): void => {
    parts.push(`${key}=${encodeURIComponent(String(value))}`);
  };

  state.entries.forEach((entry, position) => {
    const n = position + 1;
    put(`c${n}`, entry.category);
    put(`m${n}`, entry.compound);
    put(`g${n}`, entry.form || '-');
    put(`o${n}`, entry.offsetDays || 0);
    put(`d${n}`, entry.dose === '' ? 'NaN' : entry.dose);
    put(`f${n}`, entry.from);
    put(`e${n}`, entry.to);
    put(`q${n}`, entry.schedule);
    put(`p${n}`, entry.compare);
    if (entry.schedule === 'custom') {
      put(`n${n}`, entry.customDoses);
      put(`v${n}`, entry.customEvery);
      put(`u${n}`, entry.customUnit);
    }
    if (entry.doseTimes.length) put(`h${n}`, entry.doseTimes.join(','));
    if (entry.doseDays.length) put(`w${n}`, entry.doseDays.join(','));
  });

  put('l', state.lengthWeeks);
  if (!state.dynamicDate) put('x', state.startDate);
  if (state.name) put('t', state.name);
  if (state.author) put('a', state.author);

  return parts.join('&');
}
