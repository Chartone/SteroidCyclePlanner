import {
  categories,
  compounds,
  pharmaGroups,
  scheduleOptions,
  steroidGroups,
  type CategoryKey,
} from '../../data/compounds';
import {
  WEEKDAYS,
  dosingDetail,
  effectiveDays,
  effectiveTimes,
  isCustom,
} from '../../lib/dosing';
import type { CompoundEntry } from '../../lib/urlState';
import { Select, type SelectGroup, type SelectOption } from '../ui/Select';
import { TimePicker, formatHours } from '../ui/TimePicker';

interface CompoundRowProps {
  entry: CompoundEntry;
  index: number;
  lengthWeeks: number;
  startDate: string;
  canRemove: boolean;
  onChange: (patch: Partial<CompoundEntry>) => void;
  onRemove: () => void;
  onApplyDosing: (parts: { dose: number; times: number[] }[]) => void;
}

interface DosingPreset {
  label: string;
  display: string;
  parts: { dose: number; times: number[] }[];
}

const DIANABOL_PRESETS: DosingPreset[] = [
  {
    label: '40 mg/day · 10 mg capsules',
    display: '07:30 10 mg · 12:00 10 mg · 15:45 20 mg',
    parts: [
      { dose: 10, times: [7.5, 12] },
      { dose: 20, times: [15.75] },
    ],
  },
  {
    label: '50 mg/day · 10 mg capsules',
    display: '07:30 10 mg · 12:00 10 mg · 15:45 20 mg · 20:15 10 mg',
    parts: [
      { dose: 10, times: [7.5, 12, 20.25] },
      { dose: 20, times: [15.75] },
    ],
  },
  {
    label: '40 mg/day · 20 mg capsules',
    display: '09:45 20 mg · 15:45 20 mg',
    parts: [{ dose: 20, times: [9.75, 15.75] }],
  },
];

export function CompoundRow({
  entry,
  index,
  lengthWeeks,
  startDate,
  canRemove,
  onChange,
  onRemove,
  onApplyDosing,
}: CompoundRowProps) {
  const category = entry.category;
  const catalog = category !== '-' ? compounds[category] : null;
  const compound = catalog?.[entry.compound];
  const forms = compound?.forms ?? [];
  const weekOptions: SelectOption[] = Array.from({ length: lengthWeeks }, (_, i) => ({
    value: String(i + 1),
    label: `Week ${i + 1}`,
  }));

  const start = new Date(`${startDate}T12:00:00`);
  const startWeekday = Number.isNaN(start.getTime()) ? new Date().getDay() : start.getDay();

  const detail = dosingDetail(entry);
  const times = effectiveTimes(entry);
  const days = effectiveDays(entry, startWeekday);

  const groupedCatalog =
    category === 'steroids' ? steroidGroups : category === 'pharma' ? pharmaGroups : null;
  const compoundGroups: SelectGroup[] =
    catalog && groupedCatalog
      ? Object.entries(groupedCatalog).map(([label, keys]) => {
          const groupOptions = keys
            .filter((key) => catalog[key])
            .map((key) => ({ value: key, label: catalog[key].name }));
          const onlyLabel = groupOptions.length === 1 ? groupOptions[0].label : null;
          return { label: onlyLabel === label ? '' : label, options: groupOptions };
        })
      : [];
  const compoundOptions: SelectOption[] =
    catalog && !groupedCatalog
      ? Object.entries(catalog).map(([key, item]) => ({ value: key, label: item.name }))
      : [];

  const setTime = (position: number, hours: number): void => {
    const next = [...times];
    next[position] = hours;
    onChange({ doseTimes: next });
  };

  const intervalHours =
    times.length > 1
      ? Math.round((((times[1] - times[0] + 24) % 24) || 24 / times.length) * 100) / 100
      : 0;

  const applyFirstAndInterval = (first: number, interval: number): void => {
    const step = Math.max(0.5, interval || 0.5);
    const next = Array.from({ length: detail.timeCount }, (_, k) =>
      Math.round(((first + k * step) % 24) * 100) / 100,
    );
    onChange({ doseTimes: next });
  };

  const toggleDay = (weekday: number): void => {
    const max = detail.dayCount;
    let next = days.includes(weekday)
      ? days.filter((day) => day !== weekday)
      : [...days, weekday];
    if (next.length > max) next = next.slice(next.length - max);
    if (next.length === 0) return;
    onChange({ doseDays: next });
  };

  return (
    <section className="compound-card" aria-label={`Compound ${index + 1}`}>
      {canRemove && (
        <button
          type="button"
          className="compound-remove"
          aria-label={`Remove compound ${index + 1}`}
          onClick={onRemove}
        >
          ×
        </button>
      )}

      <div className="compound-grid">
        <div className="field">
          <label htmlFor={`dose-${entry.id}`}>Dose (mg)</label>
          <input
            id={`dose-${entry.id}`}
            type="number"
            min={0}
            step="any"
            placeholder="250"
            value={entry.dose}
            onChange={(event) => onChange({ dose: event.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor={`category-${entry.id}`}>Compound Type</label>
          <Select
            id={`category-${entry.id}`}
            value={category}
            placeholder="Compound Type"
            options={categories.map((item) => ({ value: item.key, label: item.label }))}
            onChange={(value) =>
              onChange({ category: value as CategoryKey, compound: '-', form: '-' })
            }
          />
        </div>

        <div className="field">
          <label htmlFor={`compound-${entry.id}`}>Compound</label>
          <Select
            id={`compound-${entry.id}`}
            value={entry.compound}
            placeholder="Compound"
            disabled={category === '-'}
            groups={compoundGroups}
            options={compoundOptions}
            onChange={(value) => onChange({ compound: value, form: '-' })}
          />
        </div>

        <div className="field">
          <label htmlFor={`form-${entry.id}`}>Ester / Type</label>
          <Select
            id={`form-${entry.id}`}
            value={entry.form}
            placeholder="Ester / Type"
            disabled={forms.length === 0}
            options={forms.map((form) => ({ value: form.key, label: form.name }))}
            onChange={(value) => onChange({ form: value })}
          />
        </div>
      </div>

      <div className="compound-schedule">
        <div className="field">
          <label htmlFor={`schedule-${entry.id}`}>Schedule</label>
          <Select
            id={`schedule-${entry.id}`}
            value={entry.schedule}
            placeholder="Select dosing schedule"
            options={[
              { value: 'custom', label: 'Custom' },
              ...scheduleOptions.map((option) => ({ value: option.value, label: option.label })),
            ]}
            onChange={(value) => onChange({ schedule: value })}
          />
        </div>

        <div className="field">
          <label htmlFor={`from-${entry.id}`}>From</label>
          <Select
            id={`from-${entry.id}`}
            value={String(entry.from)}
            options={weekOptions}
            onChange={(value) => onChange({ from: parseInt(value, 10) })}
          />
        </div>

        <div className="field">
          <label htmlFor={`to-${entry.id}`}>Through</label>
          <Select
            id={`to-${entry.id}`}
            value={String(entry.to)}
            options={weekOptions}
            onChange={(value) => onChange({ to: parseInt(value, 10) })}
          />
        </div>

        <div className="field field-switch">
          <label className="switch-label">
            <input
              type="checkbox"
              className="switch"
              checked={entry.compare}
              onChange={(event) => onChange({ compare: event.target.checked })}
              aria-label="Compare instead of accumulating matching compounds"
            />
            <span>{entry.compare ? 'Compare' : 'Accumulate'}</span>
          </label>
        </div>
      </div>

      {entry.schedule !== '0' && (
        <div className="dosing-detail">
          {isCustom(entry) && (
            <div className="custom-grid">
              <div className="field">
                <label htmlFor={`custom-doses-${entry.id}`}>Doses</label>
                <input
                  id={`custom-doses-${entry.id}`}
                  type="number"
                  min={1}
                  value={entry.customDoses}
                  onChange={(event) =>
                    onChange({ customDoses: Math.max(1, parseInt(event.target.value, 10) || 1) })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor={`custom-every-${entry.id}`}>Every</label>
                <input
                  id={`custom-every-${entry.id}`}
                  type="number"
                  min={1}
                  value={entry.customEvery}
                  onChange={(event) =>
                    onChange({ customEvery: Math.max(1, parseInt(event.target.value, 10) || 1) })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor={`custom-unit-${entry.id}`}>Unit</label>
                <Select
                  id={`custom-unit-${entry.id}`}
                  value={entry.customUnit}
                  options={[
                    { value: 'hours', label: 'hours' },
                    { value: 'days', label: 'days' },
                    { value: 'weeks', label: 'weeks' },
                  ]}
                  onChange={(value) =>
                    onChange({ customUnit: value as 'hours' | 'days' | 'weeks' })
                  }
                />
              </div>
            </div>
          )}

          {detail.timeCount === 1 && (
            <div className="chip-block">
              <span className="chip-label">Time of dose</span>
              <div className="time-inputs">
                <TimePicker
                  value={times[0] ?? 0}
                  onChange={(hours) => setTime(0, hours)}
                  ariaLabel="Dose 1 time"
                />
              </div>
            </div>
          )}

          {detail.timeCount > 1 && (
            <div className="chip-block">
              <span className="chip-label">Dosing times</span>
              <div className="interval-row">
                <TimePicker
                  value={times[0] ?? 0}
                  onChange={(hours) => applyFirstAndInterval(hours, intervalHours)}
                  ariaLabel="First dose time"
                />
                <label className="interval-field">
                  <span>every</span>
                  <input
                    type="number"
                    min={0.5}
                    max={24}
                    step={0.5}
                    value={intervalHours}
                    onChange={(event) =>
                      applyFirstAndInterval(
                        times[0] ?? 0,
                        Math.max(0.5, parseFloat(event.target.value) || 0.5),
                      )
                    }
                    aria-label="Hours between doses"
                  />
                  <span>Hours</span>
                </label>
                <span className="interval-preview">{times.map(formatHours).join(' · ')}</span>
              </div>
            </div>
          )}

          {detail.dayCount > 0 && (
            <div className="chip-block">
              <span className="chip-label">
                {detail.dayCount > 1 ? 'Days of the week' : 'First dose day'}
              </span>
              <div className="day-chips">
                {WEEKDAYS.map((label, weekday) => {
                  const selected = days.includes(weekday);
                  return (
                    <button
                      key={label}
                      type="button"
                      className="day-chip"
                      aria-pressed={selected}
                      onClick={() => toggleDay(weekday)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {entry.compound === 'dianabol' && (
        <div className="dianabol-guide">
          <div className="dianabol-guide-head">
            <strong>Dianabol dosing guide</strong>
            <span>Half-life 3-6 h · peak 1-2 h after oral intake · training at 17:00</span>
          </div>
          <p className="dianabol-guide-note">
            Concentrate the largest dose at 15:30-16:00 so the peak lands on the session, and keep
            the last dose by 20:30 to protect sleep.
          </p>
          {DIANABOL_PRESETS.map((preset) => (
            <div className="dianabol-preset" key={preset.label}>
              <div>
                <div className="dianabol-preset-label">{preset.label}</div>
                <div className="dianabol-preset-times">{preset.display}</div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onApplyDosing(preset.parts)}
              >
                Apply
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
