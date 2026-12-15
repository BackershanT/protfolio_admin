"use client";

import { useState } from "react";
import type { Testimonial } from "@/features/testimonials/domain/testimonial";
import { Button } from "@/shared/components/ui/button";
import { Card, CardFooter } from "@/shared/components/ui/card";

export interface TestimonialCardProps {
  /** Testimonial entity rendered inside the card. */
  testimonial: Testimonial;
  /** Opens the edit/update modal for this testimonial. */
  onEdit: (testimonial: Testimonial) => void;
  /** Deletes this testimonial by ID after inline confirmation. */
  onDelete: (id: number) => Promise<void> | void;
  /** Disables card actions while delete is in flight. */
  isDeleting?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-4 w-4 ${
        filled ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35"
      }`}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function EditIcon() {
  return (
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
      <path d="M12 20h9" />
      <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
    </svg>
  );
}

function TrashIcon() {
  return (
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
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  );
}

/**
 * Custom testimonial card displaying author avatar/initials, role & company,
 * star rating, featured badge, quote content, and blue Edit / red Delete icon actions.
 */
export function TestimonialCard({
  testimonial,
  onEdit,
  onDelete,
  isDeleting = false,
}: TestimonialCardProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const showAvatar = Boolean(testimonial.avatarUrl) && !avatarFailed;
  const roleCompany = [testimonial.role, testimonial.company]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card padding="md" interactive className="flex h-full flex-col justify-between">
      <div className="space-y-3.5">
        {/* Author Header + Featured Pill */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {showAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={testimonial.avatarUrl}
                alt={testimonial.name}
                loading="lazy"
                onError={() => setAvatarFailed(true)}
                className="h-11 w-11 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground"
              >
                {getInitials(testimonial.name)}
              </span>
            )}

            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
                {testimonial.name}
              </h3>
              {roleCompany ? (
                <p className="truncate text-xs text-muted-foreground">
                  {roleCompany}
                </p>
              ) : null}
            </div>
          </div>

          {testimonial.isFeatured ? (
            <span className="inline-flex shrink-0 items-center rounded-full border border-success/30 bg-success/15 px-2.5 py-0.5 text-[11px] font-semibold text-success">
              Featured
            </span>
          ) : null}
        </div>

        {/* Star Rating */}
        <div
          aria-label={`${testimonial.rating} out of 5 stars`}
          className="flex items-center gap-0.5"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <StarIcon key={index} filled={index < testimonial.rating} />
          ))}
        </div>

        {/* Quote */}
        <blockquote className="line-clamp-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          &ldquo;{testimonial.content}&rdquo;
        </blockquote>
      </div>

      {/* Edit (Blue) & Delete (Red) Icon Actions */}
      <CardFooter className="mt-4 justify-end gap-2 pt-3">
        {confirmingDelete ? (
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              variant="tertiary"
              size="sm"
              disabled={isDeleting}
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isDeleting}
              onClick={() => void onDelete(testimonial.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80"
            >
              Confirm delete
            </Button>
          </div>
        ) : (
          <>
            <Button
              variant="outlined"
              size="sm"
              disabled={isDeleting}
              aria-label="Edit"
              title="Edit"
              onClick={() => onEdit(testimonial)}
              className="w-9 border-blue-500/30 bg-blue-500/10 px-0 text-blue-600 hover:bg-blue-500/20 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 sm:w-8"
            >
              <EditIcon />
            </Button>
            <Button
              variant="outlined"
              size="sm"
              disabled={isDeleting}
              aria-label="Delete"
              title="Delete"
              onClick={() => setConfirmingDelete(true)}
              className="w-9 border-destructive/30 bg-destructive/10 px-0 text-destructive hover:bg-destructive/20 hover:text-destructive sm:w-8"
            >
              <TrashIcon />
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
