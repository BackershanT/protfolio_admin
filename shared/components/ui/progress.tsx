import type { ComponentProps } from "react";

export type ProgressSize = "sm" | "md" | "lg";
export type ProgressVariant = "primary" | "secondary" | "destructive";

export interface ProgressBarProps
  extends Omit<ComponentProps<"div">, "children"> {
  /** Current progress value. Omit (`undefined`) for indeterminate progress animation. */
  value?: number;
  /** Maximum progress value. Defaults to `100`. */
  max?: number;
  /** Visible label shown above the bar. */
  label?: string;
  /** Displays formatted percentage next to `label` when determinate. Defaults to `false`. */
  showValue?: boolean;
  /** Track height scale. Defaults to `"md"`. */
  size?: ProgressSize;
  /** Color emphasis of the progress indicator. Defaults to `"primary"`. */
  variant?: ProgressVariant;
}

const TRACK_SIZE_CLASSES: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5",
};

const INDICATOR_VARIANT_CLASSES: Record<ProgressVariant, string> = {
  primary: "bg-primary",
  secondary: "bg-foreground/60",
  destructive: "bg-destructive",
};

/**
 * Linear progress bar supporting both determinate percentages and indeterminate loading.
 */
export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  size = "md",
  variant = "primary",
  className,
  ...props
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const isDeterminate = typeof value === "number" && Number.isFinite(value);
  const clampedValue = isDeterminate
    ? Math.min(Math.max(0, value), safeMax)
    : undefined;
  const percentage =
    clampedValue !== undefined ? Math.round((clampedValue / safeMax) * 100) : undefined;

  const wrapperClasses = ["flex w-full flex-col gap-1.5", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClasses} {...props}>
      {label || (showValue && percentage !== undefined) ? (
        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
          {label ? (
            <span className="font-medium text-foreground">{label}</span>
          ) : (
            <span />
          )}
          {showValue && percentage !== undefined ? (
            <span className="tabular-nums text-muted-foreground">
              {percentage}%
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        className={`relative w-full overflow-hidden rounded-full bg-muted ${TRACK_SIZE_CLASSES[size]}`}
      >
        {isDeterminate && percentage !== undefined ? (
          <div
            className={`h-full rounded-full transition-[width] duration-300 ease-out ${INDICATOR_VARIANT_CLASSES[variant]}`}
            style={{ width: `${percentage}%` }}
          />
        ) : (
          <div
            className={`h-full w-2/5 rounded-full animate-progress-indeterminate ${INDICATOR_VARIANT_CLASSES[variant]}`}
          />
        )}
      </div>
    </div>
  );
}

export interface CircularProgressProps extends ComponentProps<"div"> {
  /** Current progress value (0 to `max`). Omit for an indeterminate spinning ring. */
  value?: number;
  /** Maximum value. Defaults to `100`. */
  max?: number;
  /** Diameter preset across `sm`, `md`, `lg`. Defaults to `"md"`. */
  size?: ProgressSize;
  /** Shows centered percentage label when determinate. Defaults to `true`. */
  showValue?: boolean;
  /** Accessible label for screen readers. Defaults to `"Progress"`. */
  label?: string;
}

const RING_DIMENSIONS: Record<ProgressSize, number> = {
  sm: 36,
  md: 52,
  lg: 72,
};

const RING_TEXT_CLASSES: Record<ProgressSize, string> = {
  sm: "text-[10px]",
  md: "text-xs",
  lg: "text-sm",
};

/**
 * Circular SVG progress ring supporting determinate percentages and indeterminate rotation.
 */
export function CircularProgress({
  value,
  max = 100,
  size = "md",
  showValue = true,
  label = "Progress",
  className,
  ...props
}: CircularProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const isDeterminate = typeof value === "number" && Number.isFinite(value);
  const clampedValue = isDeterminate
    ? Math.min(Math.max(0, value), safeMax)
    : undefined;
  const percentage =
    clampedValue !== undefined ? Math.round((clampedValue / safeMax) * 100) : undefined;

  const dimension = RING_DIMENSIONS[size];
  const strokeWidth = size === "sm" ? 3.5 : size === "md" ? 4.5 : 5.5;
  const radius = (dimension - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    percentage !== undefined
      ? circumference - (percentage / 100) * circumference
      : circumference * 0.72;

  const classes = [
    "relative inline-flex shrink-0 items-center justify-center",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clampedValue}
      style={{ width: dimension, height: dimension }}
      className={classes}
      {...props}
    >
      <svg
        aria-hidden="true"
        width={dimension}
        height={dimension}
        viewBox={`0 0 ${dimension} ${dimension}`}
        className={isDeterminate ? "-rotate-90" : "animate-spin"}
      >
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted"
        />
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="text-primary transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>

      {isDeterminate && showValue && percentage !== undefined ? (
        <span
          className={`absolute font-medium tabular-nums text-foreground ${RING_TEXT_CLASSES[size]}`}
        >
          {percentage}%
        </span>
      ) : null}
    </div>
  );
}
