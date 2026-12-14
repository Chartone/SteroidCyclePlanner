import { describe, expect, it } from 'vitest';
import { parseProtocolQuery, serializeProtocol } from './urlState';

const EXAMPLE =
  '?c1=steroids&m1=testosterone&g1=enanthate&o1=0&d1=250&f1=1&e1=16&q1=3.5&p1=false&c2=pharma&m2=arimidex&g2=-&o2=0&d2=0.5&f2=1&e2=16&q2=3.5&p2=false&l=18&t=12-Week%20Beginner%20Testosterone%20Cycle&a=SteroidPlotterAdmin';

describe('parseProtocolQuery', () => {
  it('returns null when the query has no compounds', () => {
    expect(parseProtocolQuery('?foo=bar')).toBeNull();
  });

  it('reads compounds and protocol metadata', () => {
    const parsed = parseProtocolQuery(EXAMPLE);
    expect(parsed).not.toBeNull();
    expect(parsed!.name).toBe('12-Week Beginner Testosterone Cycle');
    expect(parsed!.author).toBe('SteroidPlotterAdmin');
    expect(parsed!.lengthWeeks).toBe(18);
    expect(parsed!.dynamicDate).toBe(true);
    expect(parsed!.entries).toHaveLength(2);
    expect(parsed!.entries[0]).toMatchObject({
      category: 'steroids',
      compound: 'testosterone',
      form: 'enanthate',
      dose: '250',
      schedule: '3.5',
      from: 1,
      to: 16,
    });
    expect(parsed!.entries[1].form).toBe('-');
  });

  it('normalizes a null form', () => {
    const parsed = parseProtocolQuery('?c1=peptides&m1=hgh&g1=null&d1=1&f1=1&e1=8&q1=1&p1=false&l=8');
    expect(parsed!.entries[0].form).toBe('-');
  });

  it('keeps a fixed start date and disables the dynamic date', () => {
    const parsed = parseProtocolQuery('?c1=steroids&m1=testosterone&g1=enanthate&d1=100&f1=1&e1=8&q1=7&p1=false&l=8&x=2024-03-04');
    expect(parsed!.startDate).toBe('2024-03-04');
    expect(parsed!.dynamicDate).toBe(false);
  });
});

describe('serializeProtocol', () => {
  it('round-trips a parsed protocol', () => {
    const parsed = parseProtocolQuery(EXAMPLE)!;
    const query = serializeProtocol(parsed);
    const reparsed = parseProtocolQuery(`?${query}`)!;
    expect(reparsed.name).toBe(parsed.name);
    expect(reparsed.author).toBe(parsed.author);
    expect(reparsed.lengthWeeks).toBe(parsed.lengthWeeks);
    expect(reparsed.entries).toHaveLength(parsed.entries.length);
    expect(reparsed.entries[0].compound).toBe(parsed.entries[0].compound);
    expect(reparsed.entries[0].dose).toBe(parsed.entries[0].dose);
    expect(reparsed.entries[0].schedule).toBe(parsed.entries[0].schedule);
  });

  it('omits the date when the dynamic date is enabled', () => {
    const parsed = parseProtocolQuery(EXAMPLE)!;
    expect(serializeProtocol(parsed)).not.toContain('x=');
  });

  it('round-trips custom dosing details', () => {
    const parsed = parseProtocolQuery(
      '?c1=steroids&m1=testosterone&g1=enanthate&d1=250&f1=1&e1=12&q1=custom&p1=false&n1=3&v1=1&u1=weeks&h1=8,16&w1=1,3,5&l=12',
    )!;
    expect(parsed.entries[0]).toMatchObject({
      schedule: 'custom',
      customDoses: 3,
      customEvery: 1,
      customUnit: 'weeks',
      doseTimes: [8, 16],
      doseDays: [1, 3, 5],
    });
    const reparsed = parseProtocolQuery(`?${serializeProtocol(parsed)}`)!;
    expect(reparsed.entries[0].doseTimes).toEqual([8, 16]);
    expect(reparsed.entries[0].doseDays).toEqual([1, 3, 5]);
  });

  it('keeps legacy links free of the new dosing parameters', () => {
    const parsed = parseProtocolQuery(EXAMPLE)!;
    const query = serializeProtocol(parsed);
    expect(query).not.toMatch(/[hw]1=/);
  });
});
