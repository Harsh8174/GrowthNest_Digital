import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { INDIAN_LOCATIONS } from '@/src/data/indianCities';
import { cn } from '@/src/lib/utils';

interface CityStateComboboxProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  hasError?: boolean;
  disabled?: boolean;
  describedBy?: string;
}

export function CityStateCombobox({
  id,
  value,
  onChange,
  onBlur,
  hasError,
  disabled,
  describedBy,
}: CityStateComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INDIAN_LOCATIONS;
    return INDIAN_LOCATIONS.filter(
      (loc) =>
        loc.city.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q) ||
        loc.label.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        if (isOpen) {
          setIsOpen(false);
          setQuery('');
          onBlur?.();
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onBlur]);

  const handleSelect = (label: string) => {
    onChange(label);
    setIsOpen(false);
    setQuery('');
    onBlur?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredLocations.length === 0
          ? 0
          : (prev + 1) % filteredLocations.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredLocations.length === 0
          ? 0
          : (prev - 1 + filteredLocations.length) % filteredLocations.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredLocations[activeIndex];
      if (chosen) {
        handleSelect(chosen.label);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setQuery('');
      onBlur?.();
    }
  };

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          hasError
            ? 'border-red-500 focus-visible:ring-red-500/30'
            : 'border-slate-300 focus-visible:border-[#0F766E] focus-visible:ring-[#0F766E]/20'
        )}
      >
        <span className={value ? 'text-slate-900 truncate' : 'text-slate-400 truncate'}>
          {value || 'Select city and state'}
        </span>
        <span className="flex items-center gap-1.5 shrink-0 ml-2">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear city and state"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}
          <ChevronDown
            className={cn(
              'h-4 w-4 text-slate-500 transition-transform duration-150',
              isOpen && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </span>
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-md border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center border-b border-slate-200 px-3 py-2">
            <Search
              className="mr-2 h-4 w-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or state..."
              aria-label="Search Indian city or state"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <ul
            role="listbox"
            aria-label="Indian cities and states"
            className="max-h-56 overflow-y-auto py-1"
          >
            {filteredLocations.length === 0 ? (
              <li className="px-3 py-4 text-center text-sm text-slate-500">
                No matching Indian city or state found.
              </li>
            ) : (
              filteredLocations.map((loc, idx) => {
                const isSelected = loc.label === value;
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={loc.id}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(loc.label)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-teal-50 text-[#0F766E]'
                        : 'text-slate-800 hover:bg-slate-50'
                    )}
                  >
                    <span>
                      <span className="font-medium">{loc.city}</span>
                      <span className="text-slate-500">, {loc.state}</span>
                    </span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
