import type { ComponentProps } from "react";
import { Button, type ButtonSize } from "@/shared/components/ui/button";

export type PaginationSize = ButtonSize;

export interface PaginationProps
  extends Omit<ComponentProps<"nav">, "onChange"> {
  /** Current 1-indexed active page. */
  currentPage: number;
  /** Total number of available pages. */
  totalPages: number;
  /** Optional total record count used to render the range summary. */
  totalItems?: number;
  /** Optional items per page used alongside `totalItems` for range calculation. */
  pageSize?: number;
  /** Callback invoked when the user selects a new page. */
  onPageChange?: (page: number) => void;
  /** Optional URL builder for link-based / Server Component pagination. */
  getPageHref?: (page: number) => string;
  /** Number of sibling pages displayed on each side of `currentPage`. Defaults to `1`. */
  siblingCount?: number;
  /** Visual size scale aligned with `ButtonSize`. Defaults to `"md"`. */
  size?: PaginationSize;
  /** Shows `"Showing X–Y of Z"` when `totalItems` and `pageSize` are provided. Defaults to `true`. */
  showSummary?: boolean;
}

type PageToken = number | "ellipsis-left" | "ellipsis-right";

function buildPageTokens(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): PageToken[] {
  const totalVisibleNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalVisibleNumbers) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + siblingCount * 2;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis-right", totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + siblingCount * 2;
    const start = totalPages - rightCount + 1;
    const rightRange = Array.from({ length: rightCount }, (_, i) => start + i);
    return [1, "ellipsis-left", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i,
  );
  return [1, "ellipsis-left", ...middleRange, "ellipsis-right", totalPages];
}

const LINK_SIZE_CLASSES: Record<PaginationSize, string> = {
  sm: "h-9 px-3 text-xs sm:h-8",
  md: "h-11 px-4 text-sm sm:h-10",
  lg: "h-12 px-5 text-sm sm:px-6 sm:text-base",
};

const BASE_LINK_CLASSES =
  "inline-flex items-center justify-center rounded-lg font-medium whitespace-nowrap touch-manipulation transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Reusable pagination control supporting mobile compact controls, tablet/desktop page numbers
 * with smart ellipses, optional item-range summary, and both callback and href navigation.
 */
export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  getPageHref,
  siblingCount = 1,
  size = "md",
  showSummary = true,
  className,
  ...props
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const tokens = buildPageTokens(safeCurrent, totalPages, siblingCount);
  const hasSummary =
    showSummary &&
    typeof totalItems === "number" &&
    typeof pageSize === "number" &&
    totalItems > 0 &&
    pageSize > 0;

  const rangeStart = hasSummary ? (safeCurrent - 1) * pageSize + 1 : 0;
  const rangeEnd = hasSummary
    ? Math.min(safeCurrent * pageSize, totalItems)
    : 0;

  const isFirst = safeCurrent <= 1;
  const isLast = safeCurrent >= totalPages;

  function renderNavControl(
    targetPage: number,
    label: string,
    ariaLabel: string,
    disabled: boolean,
  ) {
    if (getPageHref && !disabled) {
      return (
        <a
          href={getPageHref(targetPage)}
          aria-label={ariaLabel}
          className={`${BASE_LINK_CLASSES} ${LINK_SIZE_CLASSES[size]} border border-border bg-transparent text-foreground hover:bg-muted`}
        >
          {label}
        </a>
      );
    }

    return (
      <Button
        variant="outlined"
        size={size}
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={
          !disabled && onPageChange ? () => onPageChange(targetPage) : undefined
        }
      >
        {label}
      </Button>
    );
  }

  const navClasses = [
    "flex w-full flex-col gap-3 sm:flex-row sm:items-center",
    hasSummary ? "sm:justify-between" : "sm:justify-center",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav aria-label="Pagination" className={navClasses} {...props}>
      {hasSummary ? (
        <p className="text-center text-xs text-muted-foreground sm:text-left sm:text-sm">
          Showing <span className="font-medium text-foreground">{rangeStart}</span>
          {"–"}
          <span className="font-medium text-foreground">{rangeEnd}</span> of{" "}
          <span className="font-medium text-foreground">{totalItems}</span>
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {renderNavControl(
          safeCurrent - 1,
          "Previous",
          "Go to previous page",
          isFirst,
        )}

        {/* Mobile compact indicator (< 640px) */}
        <span className="px-2 text-xs font-medium text-muted-foreground sm:hidden">
          Page <span className="text-foreground">{safeCurrent}</span> of{" "}
          <span className="text-foreground">{totalPages}</span>
        </span>

        {/* Tablet & Desktop numbered buttons (>= 640px) */}
        <ul className="hidden items-center gap-1 sm:flex">
          {tokens.map((token) => {
            if (typeof token !== "number") {
              return (
                <li
                  key={token}
                  aria-hidden="true"
                  className="flex h-9 w-8 items-center justify-center text-sm text-muted-foreground select-none"
                >
                  ...
                </li>
              );
            }

            const isActive = token === safeCurrent;

            if (getPageHref) {
              return (
                <li key={token}>
                  <a
                    href={getPageHref(token)}
                    aria-label={`Page ${token}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`${BASE_LINK_CLASSES} ${LINK_SIZE_CLASSES[size]} min-w-9 px-2.5 ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "bg-transparent text-foreground hover:bg-muted"
                    }`}
                  >
                    {token}
                  </a>
                </li>
              );
            }

            return (
              <li key={token}>
                <Button
                  variant={isActive ? "primary" : "tertiary"}
                  size={size}
                  aria-label={`Page ${token}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={onPageChange ? () => onPageChange(token) : undefined}
                  className="min-w-9 px-2.5"
                >
                  {token}
                </Button>
              </li>
            );
          })}
        </ul>

        {renderNavControl(safeCurrent + 1, "Next", "Go to next page", isLast)}
      </div>
    </nav>
  );
}
