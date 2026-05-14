import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export type ComboboxOption = {
  id: string;
  label: string;
  hint?: string;
};

type ComboboxProps = {
  label: string;
  placeholder?: string;
  options: ComboboxOption[];
  onSelect?: (option: ComboboxOption | null) => void;
};

function isMatch(text: string, query: string) {
  return text.toLowerCase().includes(query.trim().toLowerCase());
}

export function Combobox({
  label,
  placeholder = "Search...",
  options,
  onSelect,
}: ComboboxProps) {
  const inputId = useId();
  const listId = `${inputId}-listbox`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<ComboboxOption | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    if (!query.trim()) {
      return options;
    }

    return options.filter((option) => {
      const byLabel = isMatch(option.label, query);
      const byHint = option.hint ? isMatch(option.hint, query) : false;
      return byLabel || byHint;
    });
  }, [options, query]);

  const hasResults = filtered.length > 0;
  const activeOption = hasResults ? filtered[activeIndex] : null;
  const activeDescendant =
    isOpen && activeOption ? `${listId}-${activeOption.id}` : undefined;
  const inputBaseClass =
    "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-200/70 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-violet-400 dark:focus:ring-violet-500/20";

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (!root) {
        return;
      }

      if (!root.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(0);
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    if (!isOpen || !hasResults) {
      return;
    }

    const activeItem = optionRefs.current[activeIndex];
    activeItem?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, hasResults, isOpen]);

  const closeList = () => {
    setIsOpen(false);
    setActiveIndex(0);
  };

  const openList = () => {
    setIsOpen(true);
  };

  const resetSelection = () => {
    setSelected(null);
    onSelect?.(null);
  };

  const selectOption = (option: ComboboxOption) => {
    setSelected(option);
    setQuery(option.label);
    closeList();
    onSelect?.(option);
  };

  const onInputChange = (value: string) => {
    setQuery(value);
    openList();
    setActiveIndex(0);
    resetSelection();
  };

  const clearSelected = () => {
    setQuery("");
    resetSelection();
    openList();
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const moveActive = (step: number) => {
    if (!hasResults) {
      setActiveIndex(0);
      return;
    }

    setActiveIndex((current) => {
      const next = current + step;
      return (next + filtered.length) % filtered.length;
    });
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openList();
      moveActive(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      openList();
      moveActive(-1);
      return;
    }

    if (event.key === "Enter") {
      if (isOpen && activeOption) {
        event.preventDefault();
        selectOption(activeOption);
      }
      return;
    }

    if (event.key === "Escape") {
      closeList();
      return;
    }

    if (event.key === "Tab") {
      closeList();
    }
  };

  const inputClass = selected
    ? `${inputBaseClass} pr-20`
    : `${inputBaseClass} pr-11`;

  return (
    <div className="w-full max-w-xl text-left" ref={rootRef}>
      <label
        htmlFor={inputId}
        className="mb-2 inline-block text-sm font-semibold text-zinc-900 dark:text-zinc-100"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={inputId}
          ref={inputRef}
          type="text"
          className={inputClass}
          placeholder={placeholder}
          value={query}
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={activeDescendant}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={onInputKeyDown}
        />
        {selected ? (
          <button
            type="button"
            className="absolute top-1/2 right-9 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-zinc-100 text-xs text-zinc-700 transition hover:bg-violet-100 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-violet-500/20 dark:hover:text-violet-200"
            aria-label="Clear selected city"
            onMouseDown={(event) => event.preventDefault()}
            onClick={clearSelected}
          >
            ✕
          </button>
        ) : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
        >
          ▾
        </span>
      </div>

      {isOpen ? (
        <ul
          className="mt-2 max-h-60 list-none overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg shadow-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/20"
          role="listbox"
          id={listId}
        >
          {hasResults ? (
            filtered.map((option, index) => {
              const isActive = index === activeIndex;
              const isSelected = selected?.id === option.id;
              const optionClass = `flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-zinc-900 dark:text-zinc-100${
                isSelected ? " font-semibold" : ""
              }`;

              const rowClass = isActive
                ? `${optionClass} bg-violet-100 dark:bg-violet-500/15`
                : optionClass;

              return (
                <li
                  key={option.id}
                  id={`${listId}-${option.id}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  className={rowClass}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => selectOption(option)}
                >
                  <span>{option.label}</span>
                  {option.hint ? (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      {option.hint}
                    </span>
                  ) : null}
                </li>
              );
            })
          ) : (
            <li className="px-3 py-2 text-zinc-500 dark:text-zinc-400">
              No matches found.
            </li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
