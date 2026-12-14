import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectGroup {
  label: string;
  options: SelectOption[];
}

interface SelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options?: SelectOption[];
  groups?: SelectGroup[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

interface FlatItem {
  option: SelectOption;
  group?: string;
}

export function Select({
  id,
  value,
  onChange,
  options = [],
  groups = [],
  placeholder,
  disabled = false,
  ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [direction, setDirection] = useState<'up' | 'down'>('up');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const autoId = useId();
  const selectId = id ?? `select-${autoId}`;

  const flat = useMemo<FlatItem[]>(() => {
    const items: FlatItem[] = [];
    for (const group of groups) {
      for (const option of group.options) items.push({ option, group: group.label });
    }
    for (const option of options) items.push({ option });
    return items;
  }, [groups, options]);

  const selectable = useMemo(
    () => flat.map((item, index) => ({ ...item, index })).filter((item) => !item.option.disabled),
    [flat],
  );

  const selected = flat.find((item) => item.option.value === value)?.option;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || highlight < 0) return;
    document.getElementById(`${selectId}-opt-${highlight}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, highlight, selectId]);

  const commit = (option: SelectOption) => {
    if (option.disabled) return;
    onChange(option.value);
    setOpen(false);
  };

  const openWithSelection = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceAbove = rect.top;
      const spaceBelow = window.innerHeight - rect.bottom;
      setDirection(spaceAbove < 310 && spaceBelow > spaceAbove ? 'down' : 'up');
    }
    const current = selectable.find((item) => item.option.value === value);
    setHighlight(current?.index ?? selectable[0]?.index ?? -1);
    setOpen(true);
  };

  const move = (direction: 1 | -1) => {
    if (!selectable.length) return;
    const position = selectable.findIndex((item) => item.index === highlight);
    const next =
      position === -1
        ? direction === 1
          ? 0
          : selectable.length - 1
        : (position + direction + selectable.length) % selectable.length;
    setHighlight(selectable[next].index);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openWithSelection();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        move(-1);
        break;
      case 'Enter':
        event.preventDefault();
        if (highlight >= 0 && flat[highlight]) commit(flat[highlight].option);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        break;
      case 'Home':
        event.preventDefault();
        setHighlight(selectable[0]?.index ?? -1);
        break;
      case 'End':
        event.preventDefault();
        setHighlight(selectable[selectable.length - 1]?.index ?? -1);
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        break;
    }
  };

  const triggerLabel = selected?.label ?? placeholder ?? '';

  return (
    <div className={`select${disabled ? ' is-disabled' : ''}`} ref={containerRef}>
      <button
        type="button"
        id={selectId}
        ref={triggerRef}
        className={`select-trigger${open ? ' open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openWithSelection())}
        onKeyDown={onKeyDown}
      >
        <span className={`select-value${selected ? '' : ' select-placeholder'}`}>{triggerLabel}</span>
        <span className="select-chevron" aria-hidden="true">
          <svg viewBox="0 0 12 8" width="12" height="8">
            <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      {open && (
        <ul
          className={`select-panel${direction === 'down' ? ' down' : ''}`}
          role="listbox"
          aria-labelledby={selectId}
          aria-activedescendant={highlight >= 0 ? `${selectId}-opt-${highlight}` : undefined}
        >
          {flat.map((item, index) => {
            const showGroup = item.group && (index === 0 || flat[index - 1].group !== item.group);
            const isSelected = item.option.value === value;
            return (
              <li key={`${item.option.value}-${index}`} role="none" className={showGroup ? 'select-group-item' : undefined}>
                {showGroup && <div className="select-group-label">{item.group}</div>}
                <div
                  id={`${selectId}-opt-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={item.option.disabled || undefined}
                  className={[
                    'select-option',
                    isSelected ? 'selected' : '',
                    index === highlight ? 'highlighted' : '',
                    item.option.disabled ? 'disabled' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => commit(item.option)}
                >
                  <span>{item.option.label}</span>
                  {isSelected && (
                    <span className="select-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
