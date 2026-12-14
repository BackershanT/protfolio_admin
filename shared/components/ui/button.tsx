import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outlined";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ComponentProps<"button"> {
  /** Visual emphasis variant of the button. Defaults to `"primary"`. */
  variant?: ButtonVariant;
  /** Size scale of the button. Defaults to `"md"`. */
  size?: ButtonSize;
  /** Expands button to fill its container width (useful for mobile action stacks). */
  fullWidth?: boolean;
  /** Disables interaction and renders a loading indicator when true. */
  isLoading?: boolean;
}

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap touch-manipulation transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 active:bg-primary/80",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70",
  tertiary: "bg-transparent text-foreground hover:bg-muted active:bg-muted/80",
  outlined:
    "border border-border bg-transparent text-foreground hover:bg-muted active:bg-muted/80",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs sm:h-8",
  md: "h-11 px-4 text-sm sm:h-10",
  lg: "h-12 px-5 text-sm sm:px-6 sm:text-base",
};

/**
 * Reusable design-system button supporting primary, secondary, tertiary, and outlined
 * variants across small (`sm`), medium (`md`), and large (`lg`) sizes with touch-adaptive targets.
 */
export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  isLoading = false,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full" : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={classes}
      {...props}
    >
      {isLoading ? (
        <svg
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      ) : null}
      {children}
    </button>
  );
}
