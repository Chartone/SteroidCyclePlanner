import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

interface TimePickerProps {
  value: number; // hours, 0..24
  onChange: (hours: number) => void;
  ariaLabel?: string;
}

const MINUTES = [0, 15, 30, 45];

export const formatHours = (hours: number): string => {
  const total = Math.round(hours * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

export function TimePicker({ value, onChange, ariaLabel }: TimePickerProps) {  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const totalMinutes = (Math.round((value * 60) / 15) * 15) % (24 * 60);
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;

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
    panelRef.current
      ?.querySelector<HTMLButtonElement>(`[data-col="hour"][data-index="${hour}"]`)
      ?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const moveFocus = (
    event: KeyboardEvent<HTMLButtonElement>,
    column: 'hour' | 'minute',
    index: number,
    delta: number,
  ): void => {
    event.preventDefault();
    const size = column === 'hour' ? 24 : MINUTES.length;
    const next = (index + delta + size) % size;
    panelRef.current
      ?.querySelector<HTMLButtonElement>(`[data-col="${column}"][data-index="${next}"]`)
      ?.focus();
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div className="timepicker" ref={containerRef}>
      <button
        type="button"
        ref={triggerRef}
        className={`timepicker-trigger${open ? ' open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className="timepicker-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="15" height="15">
            <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="timepicker-value">{formatHours(value)}</span>
      </button>

      {open && (
        <div
          className="timepicker-panel"
          role="dialog"
          aria-label="Choose a time"
          ref={panelRef}
          onKeyDown={onPanelKeyDown}
        >
          <div className="timepicker-columns">
            <div className="timepicker-column">
              <div className="timepicker-column-label">Hour</div>
              {Array.from({ length: 24 }, (_, h) => (
                <button
                  key={h}
                  type="button"
                  data-col="hour"
                  data-index={h}
                  className={`timepicker-option${h === hour ? ' selected' : ''}`}
                  aria-pressed={h === hour}
                  tabIndex={h === hour ? 0 : -1}
                  onClick={() => onChange(h + minute / 60)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') moveFocus(event, 'hour', h, 1);
                    else if (event.key === 'ArrowUp') moveFocus(event, 'hour', h, -1);
                  }}
                >
                  {String(h).padStart(2, '0')}
                </button>
              ))}
            </div>
            <div className="timepicker-column">
              <div className="timepicker-column-label">Minute</div>
              {MINUTES.map((m, index) => (
                <button
                  key={m}
                  type="button"
                  data-col="minute"
                  data-index={index}
                  className={`timepicker-option${m === minute ? ' selected' : ''}`}
                  aria-pressed={m === minute}
                  tabIndex={m === minute ? 0 : -1}
                  onClick={() => onChange(hour + m / 60)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') moveFocus(event, 'minute', index, 1);
                    else if (event.key === 'ArrowUp') moveFocus(event, 'minute', index, -1);
                  }}
                >
                  {String(m).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>
          <div className="timepicker-footer">
            <button type="button" className="timepicker-done" onClick={() => setOpen(false)}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
