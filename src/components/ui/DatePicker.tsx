import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

interface DatePickerProps {
  id?: string;
  value: string; // ISO yyyy-mm-dd
  onChange: (value: string) => void;
  ariaLabel?: string;
}

const pad = (value: number): string => String(value).padStart(2, '0');

const toIso = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseIso = (iso: string): Date => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return new Date();
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
};

const startOfMonth = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), 1);
const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const sameDay = (a: Date, b: Date): boolean => toIso(a) === toIso(b);

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function DatePicker({ id, value, onChange, ariaLabel }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<Date>(() => startOfMonth(parseIso(value)));
  const [focusDate, setFocusDate] = useState<Date>(() => parseIso(value));
  const [focusTick, setFocusTick] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selected = parseIso(value);
  const today = new Date();

  const grid = useMemo(() => {
    const first = startOfMonth(view);
    const start = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [view]);

  const openPicker = () => {
    const date = parseIso(value);
    setView(startOfMonth(date));
    setFocusDate(date);
    setOpen(true);
    setFocusTick((tick) => tick + 1);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const iso = toIso(focusDate);
    panelRef.current?.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, focusTick]);

  const select = (date: Date) => {
    onChange(toIso(date));
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveFocus = (next: Date) => {
    setFocusDate(next);
    if (next.getMonth() !== view.getMonth() || next.getFullYear() !== view.getFullYear()) {
      setView(startOfMonth(next));
    }
    setFocusTick((tick) => tick + 1);
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = focusDate;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        moveFocus(addDays(current, -1));
        break;
      case 'ArrowRight':
        event.preventDefault();
        moveFocus(addDays(current, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(addDays(current, -7));
        break;
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(addDays(current, 7));
        break;
      case 'Home':
        event.preventDefault();
        moveFocus(addDays(current, -current.getDay()));
        break;
      case 'End':
        event.preventDefault();
        moveFocus(addDays(current, 6 - current.getDay()));
        break;
      case 'PageUp':
        event.preventDefault();
        moveFocus(new Date(current.getFullYear(), current.getMonth() - 1, current.getDate()));
        break;
      case 'PageDown':
        event.preventDefault();
        moveFocus(new Date(current.getFullYear(), current.getMonth() + 1, current.getDate()));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        select(current);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      default:
        break;
    }
  };

  const triggerLabel = selected.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const monthLabel = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="datepicker" ref={containerRef}>
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className={`datepicker-trigger${open ? ' open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openPicker())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            openPicker();
          }
        }}
      >
        <span className="datepicker-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="16" height="16">
            <rect x="2.5" y="4" width="15" height="13.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2.5 8h15M6.5 2.5v3M13.5 2.5v3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
        <span className="datepicker-value">{triggerLabel}</span>
        <span className="datepicker-caret" aria-hidden="true">
          <svg viewBox="0 0 12 8" width="11" height="7">
            <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      {open && (
        <div
          className="datepicker-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Choose a date"
          ref={panelRef}
          onKeyDown={onPanelKeyDown}
        >
          <div className="datepicker-header">
            <button
              type="button"
              className="datepicker-nav"
              aria-label="Previous month"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
            >
              ‹
            </button>
            <span className="datepicker-title" aria-live="polite">
              {monthLabel}
            </span>
            <button
              type="button"
              className="datepicker-nav"
              aria-label="Next month"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
            >
              ›
            </button>
          </div>

          <div className="datepicker-weekdays" aria-hidden="true">
            {WEEKDAY_LABELS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>

          <div className="datepicker-grid" role="grid">
            {grid.map((date) => {
              const iso = toIso(date);
              const inMonth = date.getMonth() === view.getMonth();
              const isSelected = sameDay(date, selected);
              const isToday = sameDay(date, today);
              const isFocus = sameDay(date, focusDate);
              return (
                <button
                  key={iso}
                  type="button"
                  role="gridcell"
                  data-date={iso}
                  tabIndex={isFocus ? 0 : -1}
                  className={[
                    'datepicker-day',
                    inMonth ? '' : 'outside',
                    isSelected ? 'selected' : '',
                    isToday ? 'today' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-selected={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => select(date)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="datepicker-footer">
            <button type="button" className="datepicker-today-btn" onClick={() => select(new Date())}>
              Today
            </button>
            <button type="button" className="datepicker-today-btn" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
