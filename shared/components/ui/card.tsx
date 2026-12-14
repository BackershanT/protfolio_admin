import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends ComponentProps<"div"> {
  /** Internal padding preset across mobile, tablet, and desktop. Defaults to `"md"`. */
  padding?: CardPadding;
  /** Adds interactive border/shadow hover feedback when true. */
  interactive?: boolean;
}

const CARD_PADDING_CLASSES: Record<CardPadding, string> = {
  none: "p-0",
  sm: "p-3 sm:p-4",
  md: "p-3.5 sm:p-5 lg:p-6",
  lg: "p-5 sm:p-7",
};

/**
 * Base surface container primitive with token-driven border, elevation, and light/dark parity.
 */
export function Card({
  padding = "md",
  interactive = false,
  className,
  ...props
}: CardProps) {
  const classes = [
    "rounded-2xl border border-border bg-surface-elevated text-foreground shadow-xs",
    CARD_PADDING_CLASSES[padding],
    interactive
      ? "transition-[border-color,box-shadow,transform] duration-150 hover:border-foreground/25 hover:shadow-sm"
      : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes} {...props} />;
}

export function CardHeader({
  className,
  ...props
}: ComponentProps<"div">) {
  const classes = ["flex flex-wrap items-center justify-between gap-1.5 sm:flex-nowrap sm:items-start sm:gap-3", className]
    .filter(Boolean)
    .join(" ");
  return <div className={classes} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: ComponentProps<"h3">) {
  const classes = [
    "text-sm font-medium tracking-tight text-muted-foreground sm:text-base",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <h3 className={classes} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: ComponentProps<"p">) {
  const classes = [
    "line-clamp-1 text-[11px] leading-snug text-muted-foreground sm:line-clamp-none sm:text-sm sm:leading-relaxed",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <p className={classes} {...props} />;
}

export function CardContent({
  className,
  ...props
}: ComponentProps<"div">) {
  const classes = ["mt-3", className].filter(Boolean).join(" ");
  return <div className={classes} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: ComponentProps<"div">) {
  const classes = [
    "mt-4 flex items-center justify-between gap-2 border-t border-border pt-3",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <div className={classes} {...props} />;
}

export interface StatCardProps {
  /** Card heading (e.g., `"Projects"`, `"Messages"`). */
  title: string;
  /** Numeric count rendered prominently with tabular figures. */
  count: number;
  /** Supporting label or summary text. */
  description?: string;
  /** Optional leading/trailing icon element. */
  icon?: ReactNode;
  /** Optional route target; turns the card into an accessible navigation link. */
  href?: string;
  /** Optional unread/alert count badge; hidden automatically when `0` or omitted. */
  badgeCount?: number;
  /** Label appended to `badgeCount` (e.g., `"unread"` -> `"3 unread"`). */
  badgeLabel?: string;
  /** Additional classes applied to the card container. */
  className?: string;
}

/**
 * Dashboard metric card displaying a module count, optional icon, and conditional unread badge.
 * The badge is omitted completely whenever `badgeCount` is `0` or undefined.
 */
export function StatCard({
  title,
  count,
  description,
  icon,
  href,
  badgeCount,
  badgeLabel = "unread",
  className,
}: StatCardProps) {
  const showBadge = typeof badgeCount === "number" && badgeCount > 0;

  const content = (
    <Card
      padding="md"
      interactive={Boolean(href)}
      className={[
        "flex h-full flex-col justify-between gap-2 sm:gap-4",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <CardHeader>
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          {icon ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground sm:h-10 sm:w-10 sm:rounded-xl">
              {icon}
            </span>
          ) : null}
          <CardTitle className="truncate text-xs font-semibold text-foreground sm:text-base">
            {title}
          </CardTitle>
        </div>

        {showBadge ? (
          <span
            aria-label={`${badgeCount} ${badgeLabel}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-destructive/25 bg-destructive/15 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-destructive sm:px-2.5 sm:text-xs"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-destructive"
            />
            {badgeCount} {badgeLabel}
          </span>
        ) : null}
      </CardHeader>

      <div className="space-y-0.5 sm:space-y-1">
        <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl lg:text-4xl">
          {count}
        </p>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </div>
    </Card>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {content}
      </Link>
    );
  }

  return content;
}
