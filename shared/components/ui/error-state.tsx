import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";

export type ErrorStateSize = "sm" | "md" | "lg";

export interface ErrorStateProps extends Omit<ComponentProps<"section">, "title"> {
  /** Short heading summarizing the failure. Defaults to `"Something went wrong"`. */
  title?: string;
  /** Safe user-facing message (never pass raw stack traces or internal secrets). */
  message?: string;
  /** Optional retry callback; renders a primary retry button when provided. */
  onRetry?: () => void;
  /** Label for the retry button. Defaults to `"Try again"`. */
  retryLabel?: string;
  /** Shows loading state on the retry button while a retry is in flight. */
  isRetrying?: boolean;
  /** Custom icon rendered inside the alert badge. Falls back to an alert icon. */
  icon?: ReactNode;
  /** Optional secondary/fallback action (e.g. navigation link or support button). */
  action?: ReactNode;
  /** Visual spacing scale across mobile, tablet, and desktop. Defaults to `"md"`. */
  size?: ErrorStateSize;
}

const SIZE_CLASSES: Record<ErrorStateSize, string> = {
  sm: "px-4 py-6 sm:px-6 sm:py-8",
  md: "px-5 py-10 sm:px-8 sm:py-12",
  lg: "px-6 py-12 sm:px-10 sm:py-16",
};

function DefaultErrorIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5" />
      <path d="M12 16.5h.01" />
    </svg>
  );
}

/**
 * Reusable error-state primitive for inline data-fetch failures and route error boundaries.
 * Adapts layout and action stacking across mobile, tablet, and desktop viewports.
 */
export function ErrorState({
  title = "Something went wrong",
  message = "We could not complete this request. Please try again.",
  onRetry,
  retryLabel = "Try again",
  isRetrying = false,
  icon,
  action,
  size = "md",
  className,
  ...props
}: ErrorStateProps) {
  const classes = [
    "flex w-full flex-col items-center justify-center rounded-2xl border border-destructive/30 bg-surface-elevated text-center",
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const buttonSize = size === "lg" ? "md" : size;

  return (
    <section role="alert" aria-live="polite" className={classes} {...props}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-destructive/25 bg-destructive/10 text-destructive">
        {icon ?? <DefaultErrorIcon />}
      </div>

      <div className="max-w-md space-y-1.5">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{message}</p>
      </div>

      {onRetry || action ? (
        <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          {onRetry ? (
            <Button
              variant="primary"
              size={buttonSize}
              isLoading={isRetrying}
              onClick={onRetry}
              className="w-full sm:w-auto"
            >
              {retryLabel}
            </Button>
          ) : null}
          {action}
        </div>
      ) : null}
    </section>
  );
}
