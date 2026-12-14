import { useId, type ComponentProps, type ReactNode } from "react";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  /** Visible label associated with the input via `htmlFor`. */
  label?: string;
  /** Helper guidance displayed below the input when no error is present. */
  hint?: string;
  /** Validation error message; switches border/ring to destructive and sets `aria-invalid`. */
  error?: string;
  /** Size scale aligned with `ButtonSize` and mobile touch ergonomics. Defaults to `"md"`. */
  size?: InputSize;
  /** Optional leading icon or adornment rendered inside the input field. */
  leftElement?: ReactNode;
  /** Optional trailing icon, badge, or action rendered inside the input field. */
  rightElement?: ReactNode;
  /** Expands field wrapper and input to full container width. Defaults to `true`. */
  fullWidth?: boolean;
  /** Additional classes applied to the outer field wrapper `<div>`. */
  containerClassName?: string;
}

const BASE_INPUT_CLASSES =
  "w-full min-w-0 rounded-lg border bg-surface-elevated text-foreground placeholder:text-muted-foreground touch-manipulation transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 read-only:bg-muted/60";

const SIZE_CLASSES: Record<InputSize, string> = {
  sm: "h-9 px-3 text-sm sm:h-8 sm:text-xs",
  md: "h-11 px-3.5 text-base sm:h-10 sm:text-sm",
  lg: "h-12 px-4 text-base",
};

/**
 * Reusable design-system input with accessible label, helper text, error state,
 * adornment slots, and mobile/tablet/desktop adaptive sizing.
 */
export function Input({
  id,
  label,
  hint,
  error,
  size = "md",
  leftElement,
  rightElement,
  fullWidth = true,
  required,
  type = "text",
  containerClassName,
  className,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [ariaDescribedBy, errorId, !error ? hintId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const stateClasses = error
    ? "border-destructive focus-visible:ring-destructive"
    : "border-border focus-visible:border-ring focus-visible:ring-ring";

  const inputClasses = [
    BASE_INPUT_CLASSES,
    SIZE_CLASSES[size],
    stateClasses,
    leftElement ? "pl-10" : undefined,
    rightElement ? "pr-10" : undefined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const wrapperClasses = [
    "flex flex-col gap-1.5",
    fullWidth ? "w-full" : "w-auto",
    containerClassName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClasses}>
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium leading-none text-foreground"
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-1 text-destructive">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className="relative flex w-full items-center">
        {leftElement ? (
          <span className="pointer-events-none absolute left-3 flex items-center text-muted-foreground">
            {leftElement}
          </span>
        ) : null}

        <input
          id={inputId}
          type={type}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={inputClasses}
          {...props}
        />

        {rightElement ? (
          <span className="absolute right-3 flex items-center text-muted-foreground">
            {rightElement}
          </span>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
