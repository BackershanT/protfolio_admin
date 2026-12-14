import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input, type InputSize } from "@/shared/components/ui/input";

export interface SearchFilterOption {
  label: string;
  value: string;
}

export interface SearchFilterSelect {
  /** Unique identifier for the filter control. */
  id: string;
  /** Accessible label for screen readers (and placeholder/prefix context). */
  label: string;
  /** Optional form field name for native GET/Server Action forms. */
  name?: string;
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial selected value. */
  defaultValue?: string;
  /** Available select options. */
  options: readonly SearchFilterOption[];
  /** Callback invoked when the filter selection changes. */
  onChange?: (value: string) => void;
}

export interface SearchFilterProps extends ComponentProps<"div"> {
  /** Controlled search query value. */
  searchValue?: string;
  /** Uncontrolled initial search query value. */
  defaultSearchValue?: string;
  /** Optional form field name for the search input. */
  searchName?: string;
  /** Placeholder text for the search input. Defaults to `"Search..."`. */
  searchPlaceholder?: string;
  /** Accessible label for the search input. Defaults to `"Search"`. */
  searchLabel?: string;
  /** Callback invoked when the search query changes. */
  onSearchChange?: (value: string) => void;
  /** Optional list of dropdown filters rendered alongside the search bar. */
  filters?: readonly SearchFilterSelect[];
  /** Callback invoked when the user clicks Reset; renders a reset button when provided. */
  onReset?: () => void;
  /** Controls visibility/disabled state of the Reset button. */
  hasActiveFilters?: boolean;
  /** Optional trailing toolbar slot (e.g. primary create button or view toggle). */
  actions?: ReactNode;
  /** Visual size scale aligned across Input and Button. Defaults to `"md"`. */
  size?: InputSize;
}

const SELECT_SIZE_CLASSES: Record<InputSize, string> = {
  sm: "h-9 px-3 pr-8 text-sm sm:h-8 sm:text-xs",
  md: "h-11 px-3.5 pr-9 text-base sm:h-10 sm:text-sm",
  lg: "h-12 px-4 pr-10 text-base",
};

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Responsive search and filter toolbar for admin tables and resource lists.
 * Stacks cleanly on mobile, wraps on tablet, and aligns inline on desktop.
 */
export function SearchFilter({
  searchValue,
  defaultSearchValue,
  searchName = "q",
  searchPlaceholder = "Search...",
  searchLabel = "Search",
  onSearchChange,
  filters = [],
  onReset,
  hasActiveFilters,
  actions,
  size = "md",
  className,
  ...props
}: SearchFilterProps) {
  const showClearSearch =
    Boolean(onSearchChange) &&
    typeof searchValue === "string" &&
    searchValue.length > 0;

  const inferredActive =
    hasActiveFilters ??
    (Boolean(searchValue) ||
      filters.some((filter) => Boolean(filter.value && filter.value.length > 0)));

  const containerClasses = [
    "flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div role="search" className={containerClasses} {...props}>
      <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1">
        <Input
          type="text"
          name={searchName}
          value={searchValue}
          defaultValue={defaultSearchValue}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          size={size}
          containerClassName="w-full sm:min-w-60 sm:flex-1 lg:max-w-sm"
          leftElement={<SearchIcon />}
          rightElement={
            showClearSearch && onSearchChange ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ClearIcon />
              </button>
            ) : undefined
          }
          onChange={
            onSearchChange
              ? (event) => onSearchChange(event.target.value)
              : undefined
          }
        />

        {filters.length > 0 ? (
          <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            {filters.map((filter) => (
              <div key={filter.id} className="relative w-full sm:w-auto">
                <select
                  id={filter.id}
                  name={filter.name ?? filter.id}
                  aria-label={filter.label}
                  value={filter.value}
                  defaultValue={filter.defaultValue}
                  onChange={
                    filter.onChange
                      ? (event) => filter.onChange?.(event.target.value)
                      : undefined
                  }
                  className={`w-full appearance-none rounded-lg border border-border bg-surface-elevated text-foreground touch-manipulation transition-colors duration-150 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto sm:min-w-36 ${SELECT_SIZE_CLASSES[size]}`}
                >
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <ChevronDownIcon />
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {onReset && inferredActive ? (
          <Button
            variant="tertiary"
            size={size}
            onClick={onReset}
            className="w-full sm:w-auto"
          >
            Reset
          </Button>
        ) : null}
      </div>

      {actions ? (
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end lg:shrink-0">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
