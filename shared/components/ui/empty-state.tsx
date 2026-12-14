import type { ComponentProps, ReactNode } from "react";

export type EmptyStateSize = "sm" | "md" | "lg";

export interface EmptyStateProps extends Omit<ComponentProps<"section">, "title"> {
  /** Primary heading describing the empty view. */
  title: string;
  /** Optional supporting explanation or next-step guidance. */
  description?: string;
  /** Custom icon rendered inside the leading badge. Falls back to a default inbox/folder icon. */
  icon?: ReactNode;
  /** Primary call-to-action element (e.g. `<Button>` or `<Link>`). */
  action?: ReactNode;
  /** Optional secondary action rendered alongside the primary action. */
  secondaryAction?: ReactNode;
  /** Visual spacing scale across mobile, tablet, and desktop. Defaults to `"md"`. */
  size?: EmptyStateSize;
}

const SIZE_CLASSES: Record<EmptyStateSize, string> = {
  sm: "px-4 py-6 sm:px-6 sm:py-8",
  md: "px-5 py-10 sm:px-8 sm:py-12",
  lg: "px-6 py-12 sm:px-10 sm:py-16",
};

function DefaultEmptyIcon() {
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
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M9 13h6" />
    </svg>
  );
}

/**
 * Reusable empty-state primitive for lists, tables, search results, and dashboard modules.
 * Adapts padding and action stacking across mobile, tablet, and desktop viewports.
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  secondaryAction,
  size = "md",
  className,
  ...props
}: EmptyStateProps) {
  const classes = [
    "flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-elevated text-center",
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section aria-label={title} className={classes} {...props}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
        {icon ?? <DefaultEmptyIcon />}
      </div>

      <div className="max-w-md space-y-1.5">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
          {title}
        </h2>
        {description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {action || secondaryAction ? (
        <div className="mt-6 flex w-full flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </section>
  );
}
