import type { ComponentProps, ReactNode } from "react";

export type LoaderSize = "sm" | "md" | "lg" | "xl";
export type SpinnerVariant = "primary" | "muted" | "current";

export interface SpinnerProps extends ComponentProps<"span"> {
  /** Visual diameter of the spinner. Defaults to `"md"`. */
  size?: LoaderSize;
  /** Color style of the spinner. Defaults to `"primary"`. */
  variant?: SpinnerVariant;
  /** Screen-reader status announcement. Defaults to `"Loading..."`. */
  label?: string;
}

const SPINNER_SIZE_CLASSES: Record<LoaderSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
  xl: "h-10 w-10",
};

const SPINNER_VARIANT_CLASSES: Record<SpinnerVariant, string> = {
  primary: "text-primary",
  muted: "text-muted-foreground",
  current: "text-current",
};

/**
 * Accessible rotating spinner for inline controls, cards, and section loaders.
 */
export function Spinner({
  size = "md",
  variant = "primary",
  label = "Loading...",
  className,
  ...props
}: SpinnerProps) {
  const classes = [
    "inline-flex shrink-0 items-center justify-center",
    SPINNER_VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span role="status" aria-live="polite" className={classes} {...props}>
      <svg
        aria-hidden="true"
        className={`animate-spin ${SPINNER_SIZE_CLASSES[size]}`}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        <path
          className="opacity-85"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v3.5A4.5 4.5 0 007.5 12H4z"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export interface DotsLoaderProps extends ComponentProps<"span"> {
  /** Dot size preset (`sm`, `md`, `lg`). Defaults to `"md"`. */
  size?: Exclude<LoaderSize, "xl">;
  /** Screen-reader status announcement. Defaults to `"Loading..."`. */
  label?: string;
}

const DOT_SIZE_CLASSES: Record<Exclude<LoaderSize, "xl">, string> = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-2.5 w-2.5",
};

/**
 * Three-dot pulsing indicator for inline status bars, chats, or compact loading feedback.
 */
export function DotsLoader({
  size = "md",
  label = "Loading...",
  className,
  ...props
}: DotsLoaderProps) {
  const classes = [
    "inline-flex items-center gap-1 text-foreground",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span role="status" aria-live="polite" className={classes} {...props}>
      <span
        aria-hidden="true"
        className={`rounded-full bg-current animate-pulse ${DOT_SIZE_CLASSES[size]}`}
      />
      <span
        aria-hidden="true"
        className={`rounded-full bg-current animate-pulse [animation-delay:150ms] ${DOT_SIZE_CLASSES[size]}`}
      />
      <span
        aria-hidden="true"
        className={`rounded-full bg-current animate-pulse [animation-delay:300ms] ${DOT_SIZE_CLASSES[size]}`}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export interface LoadingSectionProps
  extends Omit<ComponentProps<"section">, "title"> {
  /** Primary status message displayed below the indicator. Defaults to `"Loading..."`. */
  label?: string;
  /** Optional supporting context text. */
  description?: string;
  /** Visual spacing scale across mobile, tablet, and desktop. Defaults to `"md"`. */
  size?: Exclude<LoaderSize, "xl">;
  /** Optional custom indicator element; defaults to `<Spinner />`. */
  indicator?: ReactNode;
}

const SECTION_PADDING_CLASSES: Record<Exclude<LoaderSize, "xl">, string> = {
  sm: "px-4 py-6 sm:px-6 sm:py-8",
  md: "px-5 py-10 sm:px-8 sm:py-12",
  lg: "px-6 py-12 sm:px-10 sm:py-16",
};

/**
 * Centered section/Suspense fallback loader matching `EmptyState` and `ErrorState` proportions.
 */
export function LoadingSection({
  label = "Loading...",
  description,
  size = "md",
  indicator,
  className,
  ...props
}: LoadingSectionProps) {
  const spinnerSize: LoaderSize =
    size === "sm" ? "md" : size === "md" ? "lg" : "xl";

  const classes = [
    "flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-surface-elevated text-center",
    SECTION_PADDING_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={classes}
      {...props}
    >
      {indicator ?? <Spinner size={spinnerSize} label={label} />}
      <div className="max-w-sm space-y-1">
        <p className="text-sm font-medium text-foreground sm:text-base">
          {label}
        </p>
        {description ? (
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export interface LoadingOverlayProps extends ComponentProps<"div"> {
  /** Controls visibility of the overlay. Defaults to `true`. */
  isLoading?: boolean;
  /** Optional status label shown beneath the spinner. */
  label?: string;
  /** Covers the entire viewport (`fixed inset-0`) instead of the nearest `relative` parent. */
  fullscreen?: boolean;
  /** Optional custom indicator element; defaults to `<Spinner size="lg" />`. */
  indicator?: ReactNode;
}

/**
 * Translucent blocking loading overlay for async form saves, modal actions, or full-page transitions.
 */
export function LoadingOverlay({
  isLoading = true,
  label = "Saving changes...",
  fullscreen = false,
  indicator,
  className,
  ...props
}: LoadingOverlayProps) {
  if (!isLoading) {
    return null;
  }

  const classes = [
    fullscreen ? "fixed inset-0 z-50" : "absolute inset-0 z-20 rounded-[inherit]",
    "flex flex-col items-center justify-center gap-3 bg-background/75 p-4 backdrop-blur-xs",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={classes}
      {...props}
    >
      {indicator ?? <Spinner size="lg" label={label} />}
      {label ? (
        <p className="text-sm font-medium text-foreground">{label}</p>
      ) : null}
    </div>
  );
}
