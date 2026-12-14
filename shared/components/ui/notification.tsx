"use client";

import { useEffect, useState, type ComponentProps } from "react";

export type NotificationVariant = "success" | "info" | "warning" | "error";
export type NotificationPosition =
  | "top-right"
  | "top-center"
  | "bottom-right"
  | "inline";

export interface NotificationProps extends Omit<ComponentProps<"div">, "title"> {
  /** Primary notification heading. */
  title: string;
  /** Optional supporting details displayed beneath `title`. */
  description?: string;
  /** Visual semantic tone. Defaults to `"info"`. */
  variant?: NotificationVariant;
  /** Floating screen placement or inline card mode. Defaults to `"top-right"`. */
  position?: NotificationPosition;
  /** Auto-dismiss delay in milliseconds. Set `0` to persist until manually dismissed. Defaults to `5000`. */
  durationMs?: number;
  /** Renders a dismiss close button when true. Defaults to `true`. */
  dismissible?: boolean;
  /** Optional query param name to remove from the browser URL on mount (prevents replay on reload). */
  clearQueryParam?: string;
  /** Callback fired after the notification is dismissed. */
  onDismiss?: () => void;
}

const POSITION_CLASSES: Record<NotificationPosition, string> = {
  "top-right":
    "fixed inset-x-4 top-4 z-50 sm:inset-x-auto sm:right-6 sm:top-6 sm:w-full sm:max-w-sm",
  "top-center":
    "fixed inset-x-4 top-4 z-50 sm:left-1/2 sm:right-auto sm:top-6 sm:w-full sm:max-w-md sm:-translate-x-1/2",
  "bottom-right":
    "fixed inset-x-4 bottom-4 z-50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-sm",
  inline: "relative w-full",
};

const VARIANT_CONTAINER_CLASSES: Record<NotificationVariant, string> = {
  success: "border-success/35 bg-surface-elevated",
  info: "border-border bg-surface-elevated",
  warning: "border-foreground/25 bg-surface-elevated",
  error: "border-destructive/35 bg-surface-elevated",
};

const VARIANT_BADGE_CLASSES: Record<NotificationVariant, string> = {
  success: "bg-success/15 text-success border-success/25",
  info: "bg-muted text-foreground border-border",
  warning: "bg-secondary text-secondary-foreground border-border",
  error: "bg-destructive/15 text-destructive border-destructive/25",
};

function NotificationIcon({ variant }: { variant: NotificationVariant }) {
  if (variant === "success") {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  }

  if (variant === "error") {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5" />
        <path d="M12 16.5h.01" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

/**
 * Custom accessible notification toast/banner supporting semantic variants,
 * responsive mobile/tablet/desktop placement, auto-dismiss, and manual close.
 */
export function Notification({
  title,
  description,
  variant = "info",
  position = "top-right",
  durationMs = 5000,
  dismissible = true,
  clearQueryParam,
  onDismiss,
  className,
  ...props
}: NotificationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!clearQueryParam || typeof window === "undefined") {
      return;
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has(clearQueryParam)) {
      url.searchParams.delete(clearQueryParam);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, [clearQueryParam]);

  useEffect(() => {
    if (!isVisible || durationMs <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsVisible(false);
      onDismiss?.();
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [durationMs, isVisible, onDismiss]);

  if (!isVisible) {
    return null;
  }

  const classes = [
    "flex items-start gap-3 rounded-xl border p-4 shadow-lg backdrop-blur-sm transition-all duration-150",
    POSITION_CLASSES[position],
    VARIANT_CONTAINER_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  function handleDismiss() {
    setIsVisible(false);
    onDismiss?.();
  }

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className={classes}
      {...props}
    >
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${VARIANT_BADGE_CLASSES[variant]}`}
      >
        <NotificationIcon variant={variant} />
      </span>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-semibold tracking-tight text-foreground">
          {title}
        </p>
        {description ? (
          <p className="truncate text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {dismissible ? (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={handleDismiss}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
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
        </button>
      ) : null}
    </div>
  );
}
