import type { ComponentProps } from "react";

export type SkeletonVariant = "text" | "circular" | "rectangular" | "rounded";

export interface SkeletonProps extends ComponentProps<"div"> {
  /** Geometric shape preset of the skeleton placeholder. Defaults to `"rounded"`. */
  variant?: SkeletonVariant;
  /** Disables the pulse animation when static placeholders are desired. */
  animate?: boolean;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: "h-4 w-full rounded-md",
  circular: "rounded-full",
  rectangular: "rounded-none",
  rounded: "rounded-xl",
};

/**
 * Base skeleton placeholder block for loading states.
 */
export function Skeleton({
  variant = "rounded",
  animate = true,
  className,
  ...props
}: SkeletonProps) {
  const classes = [
    "bg-muted",
    animate ? "animate-pulse" : undefined,
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div aria-hidden="true" className={classes} {...props} />;
}

export interface SkeletonTextProps extends ComponentProps<"div"> {
  /** Number of placeholder lines to render. Defaults to `3`. */
  lines?: number;
}

/**
 * Multi-line text skeleton with a naturally shortened trailing line.
 */
export function SkeletonText({
  lines = 3,
  className,
  ...props
}: SkeletonTextProps) {
  const count = Math.max(1, lines);
  const classes = ["flex w-full flex-col gap-2.5", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div aria-hidden="true" className={classes} {...props}>
      {Array.from({ length: count }, (_, index) => {
        const isLast = count > 1 && index === count - 1;
        return (
          <Skeleton
            key={index}
            variant="text"
            className={isLast ? "w-2/3" : "w-full"}
          />
        );
      })}
    </div>
  );
}

export interface SkeletonCardProps extends ComponentProps<"div"> {
  /** Renders a footer action row when true. Defaults to `true`. */
  showFooter?: boolean;
}

/**
 * Responsive card skeleton matching dashboard module and resource cards.
 */
export function SkeletonCard({
  showFooter = true,
  className,
  ...props
}: SkeletonCardProps) {
  const classes = [
    "flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface-elevated p-5",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div aria-hidden="true" className={classes} {...props}>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-32 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>
        <SkeletonText lines={2} />
      </div>

      {showFooter ? (
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <Skeleton className="h-8 w-20 rounded-lg" />
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      ) : null}
    </div>
  );
}

export interface SkeletonTableProps extends ComponentProps<"div"> {
  /** Number of body rows to render. Defaults to `5`. */
  rows?: number;
  /** Number of columns on tablet/desktop viewports. Defaults to `4`. */
  columns?: number;
}

/**
 * Adaptive table/list skeleton: renders stacked cards on mobile and tabular rows on `sm+`.
 */
export function SkeletonTable({
  rows = 5,
  columns = 4,
  className,
  ...props
}: SkeletonTableProps) {
  const rowCount = Math.max(1, rows);
  const colCount = Math.max(2, columns);

  const classes = [
    "w-full overflow-hidden rounded-xl border border-border bg-surface-elevated",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading table data"
      className={classes}
      {...props}
    >
      <span className="sr-only">Loading table data...</span>

      {/* Desktop & Tablet Header Skeleton */}
      <div className="hidden border-b border-border bg-surface px-5 py-3.5 sm:grid sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:gap-4" style={{ ["--cols" as string]: colCount }}>
        {Array.from({ length: colCount }, (_, colIndex) => (
          <Skeleton key={colIndex} className="h-4 w-20 rounded-md" />
        ))}
      </div>

      <div className="divide-y divide-border">
        {Array.from({ length: rowCount }, (_, rowIndex) => (
          <div key={rowIndex} className="px-4 py-4 sm:px-5">
            {/* Mobile Stacked Row */}
            <div className="flex flex-col gap-2 sm:hidden">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-40 rounded-md" />
                <Skeleton className="h-5 w-16 rounded-md" />
              </div>
              <Skeleton className="h-3.5 w-2/3 rounded-md" />
            </div>

            {/* Tablet & Desktop Row */}
            <div
              className="hidden items-center sm:grid sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))] sm:gap-4"
              style={{ ["--cols" as string]: colCount }}
            >
              {Array.from({ length: colCount }, (_, colIndex) => (
                <Skeleton
                  key={colIndex}
                  className={
                    colIndex === 0
                      ? "h-4 w-4/5 rounded-md"
                      : colIndex === colCount - 1
                        ? "ml-auto h-8 w-16 rounded-lg"
                        : "h-4 w-3/5 rounded-md"
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
