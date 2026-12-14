import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageLayout } from '../components/Layout';
import { CompoundRow } from '../components/plot/CompoundRow';
import { PlotChart } from '../components/plot/PlotChart';
import { ProtocolSummary } from '../components/plot/ProtocolSummary';
import { Select } from '../components/ui/Select';
import { DatePicker } from '../components/ui/DatePicker';
import { compounds, lengthOptions } from '../data/compounds';
import { buildSeries, type PlotEntry, type PlotSeries } from '../lib/pk';
import {
  parseProtocolQuery,
  serializeProtocol,
  type ProtocolState,
} from '../lib/urlState';
import { useProtocolStore } from '../state/protocolStore';

function toPlotEntries(protocol: ProtocolState): PlotEntry[] {
  return protocol.entries
    .filter((entry) => entry.category !== '-' && entry.compound !== '-')
    .map((entry) => ({
      category: entry.category as PlotEntry['category'],
      compound: entry.compound,
      form: entry.form,
      dose: parseFloat(entry.dose) || 0,
      schedule: entry.schedule,
      from: entry.from,
      to: entry.to,
      offsetDays: entry.offsetDays,
      compare: entry.compare,
      bloodLevel: entry.bloodLevel,
      customDoses: entry.customDoses,
      customEvery: entry.customEvery,
      customUnit: entry.customUnit,
      doseTimes: entry.doseTimes,
      doseDays: entry.doseDays,
    }));
}

function validate(protocol: ProtocolState): string | null {
  for (const entry of protocol.entries) {
    if (entry.dose.trim() === '') return 'Please fill in the dosage (mg) for every compound.';
    if (entry.category === '-' || entry.compound === '-') return 'Please select a compound for every entry.';
    const hasForms = (compounds[entry.category]?.[entry.compound]?.forms.length ?? 0) > 0;
    if (hasForms && entry.form === '-') return 'Please select a compound type for every compound that requires it.';
    if (entry.schedule === '0') return 'Please ensure you have chosen a schedule for every compound.';
  }
  return null;
}

export function PlotPage() {
  const [searchParams] = useSearchParams();
  const store = useProtocolStore();
  const [series, setSeries] = useState<PlotSeries[] | null>(null);
  const [plotted, setPlotted] = useState<ProtocolState | null>(null);
  const [chartStart, setChartStart] = useState<Date>(new Date());
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const chartAnchor = useRef<HTMLDivElement>(null);
  const initialQuery = useRef(searchParams.toString());

  const plot = (protocol: ProtocolState): void => {
    const problem = validate(protocol);
    if (problem) {
      setError(problem);
      setSeries(null);
      setPlotted(null);
      return;
    }
    setError(null);
    const start = protocol.dynamicDate
      ? new Date()
      : new Date(`${protocol.startDate}T12:00:00`);
    const safeStart = Number.isNaN(start.getTime()) ? new Date() : start;
    const utcStart = new Date(
      Date.UTC(safeStart.getFullYear(), safeStart.getMonth(), safeStart.getDate(), 12, 0, 0),
    );
    const nextSeries = buildSeries(toPlotEntries(protocol), {
      lengthWeeks: protocol.lengthWeeks,
      startDate: utcStart,
    });
    setSeries(nextSeries);
    setPlotted(protocol);
    setChartStart(utcStart);
    window.setTimeout(() => chartAnchor.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  // load a shared protocol from the query string once
  useEffect(() => {
    const parsed = parseProtocolQuery(initialQuery.current);
    if (parsed) {
      store.load(parsed);
      plot(parsed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyShareLink = async (): Promise<void> => {
    const query = serializeProtocol(useProtocolStore.getState());
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement('textarea');
      area.value = url;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const newProtocol = (): void => {
    store.reset();
    setSeries(null);
    setPlotted(null);
    setError(null);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const changeLength = (value: number): void => {
    store.setField({ lengthWeeks: value });
    for (const entry of store.entries) {
      store.updateEntry(entry.id, {
        from: Math.min(entry.from, value),
        to: Math.min(entry.to, value),
      });
    }
  };

  const applyDosing = (entryId: string, parts: { dose: number; times: number[] }[]): void => {
    const source = useProtocolStore.getState().entries.find((entry) => entry.id === entryId);
    if (!source || parts.length === 0) return;
    const [first, ...rest] = parts;
    store.updateEntry(entryId, {
      dose: String(first.dose),
      schedule: 'custom',
      customDoses: first.times.length,
      customEvery: 1,
      customUnit: 'days',
      doseTimes: first.times,
      doseDays: [],
    });
    for (const part of rest) {
      store.addEntry({
        category: source.category,
        compound: source.compound,
        form: source.form,
        dose: String(part.dose),
        schedule: 'custom',
        customDoses: part.times.length,
        customEvery: 1,
        customUnit: 'days',
        doseTimes: part.times,
        from: source.from,
        to: source.to,
        compare: source.compare,
      });
    }
  };

  return (
    <PageLayout>
      <article className="content-card">
        <h1 className="page-title">Plot Your Protocol</h1>
        <p className="page-subtitle">
          Choose your compounds, doses and schedule. The estimate plots concentration over time.
        </p>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="protocol-name">Name your cycle/protocol (optional)</label>
            <input
              id="protocol-name"
              type="text"
              placeholder="My Steroid Cycle"
              value={store.name}
              onChange={(event) => store.setField({ name: event.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="author">Your Name (optional)</label>
            <input
              id="author"
              type="text"
              placeholder="Anonymous User"
              value={store.author}
              onChange={(event) => store.setField({ author: event.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="length">Cycle Length</label>
            <Select
              id="length"
              value={String(store.lengthWeeks)}
              options={lengthOptions.map((weeks) => ({ value: String(weeks), label: `${weeks} weeks` }))}
              onChange={(value) => changeLength(parseInt(value, 10))}
            />
          </div>
          <div className="field">
            <label htmlFor="start-date">Start date</label>
            <DatePicker
              id="start-date"
              value={store.startDate}
              onChange={(value) => store.setField({ startDate: value })}
              ariaLabel="Start date"
            />
          </div>
        </div>

        <h2 className="mt-2">Compounds</h2>
        {store.entries.map((entry, index) => (
          <CompoundRow
            key={entry.id}
            entry={entry}
            index={index}
            lengthWeeks={store.lengthWeeks}
            startDate={store.startDate}
            canRemove={store.entries.length > 1}
            onChange={(patch) => store.updateEntry(entry.id, patch)}
            onRemove={() => store.removeEntry(entry.id)}
            onApplyDosing={(parts) => applyDosing(entry.id, parts)}
          />
        ))}

        {error && (
          <div className="warning-box danger visible" role="alert">
            {error}
          </div>
        )}

        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={() => plot(useProtocolStore.getState())}>
            Plot
          </button>
          <button type="button" className="btn btn-dark" onClick={() => store.addEntry()}>
            Add another compound
          </button>
          <button type="button" className="btn btn-danger" onClick={newProtocol}>
            Reset
          </button>
        </div>

        {series && plotted && (
          <div className="chart-section" ref={chartAnchor}>
            <PlotChart key={chartStart.getTime() + series.length} series={series} startDate={chartStart} />

            <div className="share-bar">
              <button type="button" className="btn btn-success" onClick={copyShareLink}>
                Share This Protocol
              </button>
              <button type="button" className="btn btn-primary" onClick={newProtocol}>
                New Protocol
              </button>
            </div>
            <div className="copy-message" role="status">
              {copied ? 'Graph link copied to clipboard!' : ''}
            </div>

            <ProtocolSummary protocol={plotted} />
          </div>
        )}
      </article>
    </PageLayout>
  );
}
