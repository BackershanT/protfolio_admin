"use client";

import { useState } from "react";
import type { AboutFeature } from "@/features/about/domain/about";
import { Button } from "@/shared/components/ui/button";
import { Card, CardFooter } from "@/shared/components/ui/card";

export interface AboutCardProps {
  /** About highlight entity rendered inside the card. */
  feature: AboutFeature;
  /** Opens the edit/update modal for this highlight. */
  onEdit: (feature: AboutFeature) => void;
  /** Deletes this highlight by ID after inline confirmation. */
  onDelete: (id: string) => Promise<void> | void;
  /** Disables card actions while delete is in flight. */
  isDeleting?: boolean;
}

function FeatureIcon({ iconName }: { iconName: string }) {
  const normalized = iconName.toLowerCase();

  if (normalized.includes("phone") || normalized.includes("mobile")) {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
        <path d="M12 18h.01" />
      </svg>
    );
  }

  if (normalized.includes("palette") || normalized.includes("design")) {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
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
 * Custom About Me highlight card displaying mapped icon, sort order badge,
 * title, description, and blue Edit / red Delete icon actions.
 */
export function AboutCard({
  feature,
  onEdit,
  onDelete,
  isDeleting = false,
}: AboutCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <Card padding="md" interactive className="flex h-full flex-col justify-between">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
            <FeatureIcon iconName={feature.iconName} />
          </span>

          <div className="flex items-center gap-1.5">
            <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              {feature.iconName}
            </span>
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-foreground">
              #{feature.sortOrder}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {feature.title}
          </h3>
          <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {feature.description}
          </p>
        </div>
      </div>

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
              onClick={() => void onDelete(feature.id)}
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
              onClick={() => onEdit(feature)}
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
