import { compoundDisplayName, type CategoryKey } from '../../data/compounds';
import { scheduleOptions } from '../../data/compounds';
import type { ProtocolState } from '../../lib/urlState';

const day = 24 * 60 * 60 * 1000;

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function parseStart(startDate: string): Date {
  const date = new Date(`${startDate}T12:00:00`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function scheduleLabel(entry: ProtocolState['entries'][number]): string {
  if (entry.schedule === 'custom') {
    const unit = entry.customUnit;
    const doses = entry.customDoses === 1 ? 'dose' : 'doses';
    return `${entry.customDoses} ${doses} every ${entry.customEvery} ${unit}`;
  }
  const option = scheduleOptions.find((item) => item.value === entry.schedule);
  return option ? option.label.toLowerCase() : `every ${entry.schedule} days`;
}

interface ProtocolSummaryProps {
  protocol: ProtocolState;
}

export function ProtocolSummary({ protocol }: ProtocolSummaryProps) {
  const start = parseStart(protocol.startDate);
  const end = new Date(start.getTime() + (protocol.lengthWeeks * 7 - 1) * day);

  const entries = protocol.entries.filter(
    (entry) => entry.compound !== '-' && entry.category !== '-' && entry.dose !== '',
  );

  return (
    <div className="summary">
      <h2>Protocol Summary</h2>
      <h3>Cycle Overview</h3>
      <ul>
        <li>
          <strong>Protocol Name:</strong> {protocol.name || 'Unnamed Protocol'}
        </li>
        <li>
          <strong>Author:</strong> {protocol.author || 'Anonymous'}
        </li>
        <li>
          <strong>Start Date:</strong> {formatDate(start)}
        </li>
        <li>
          <strong>End Date:</strong> {formatDate(end)}
        </li>
        <li>
          <strong>Duration:</strong> {protocol.lengthWeeks} weeks
        </li>
      </ul>

      <h3>Compounds Used</h3>
      <div className="compound-list">
        {entries.map((entry) => {
          const entryStart = new Date(
            start.getTime() + ((entry.from - 1) * 7 + entry.offsetDays) * day,
          );
          const entryEnd = new Date(start.getTime() + ((entry.to - 1) * 7 + 6) * day);
          return (
            <div className="compound-summary" key={entry.id}>
              <h4>{compoundDisplayName(entry.category as CategoryKey, entry.compound, entry.form)}</h4>
              <ul>
                <li>Dose: {entry.dose}mg</li>
                <li>Schedule: {scheduleLabel(entry)}</li>
                <li>
                  Weeks: {entry.from} to {entry.to}
                  {entry.offsetDays > 0 ? ` (offset: +${entry.offsetDays} days)` : ''}
                </li>
                <li>Starts: {formatDate(entryStart)}</li>
                <li>Ends: {formatDate(entryEnd)}</li>
              </ul>
            </div>
          );
        })}
        {entries.length === 0 && <p className="small">No compounds configured yet.</p>}
      </div>
    </div>
  );
}
