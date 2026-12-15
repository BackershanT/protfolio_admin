"use client";

import { useState } from "react";
import type { Skill } from "@/features/skills/domain/skill";
import { Button } from "@/shared/components/ui/button";
import { Card, CardFooter } from "@/shared/components/ui/card";

export interface SkillCardProps {
  /** Skill entity rendered inside the card. */
  skill: Skill;
  /** Opens the edit/update modal for this skill. */
  onEdit: (skill: Skill) => void;
  /** Deletes this skill by ID after inline confirmation. */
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
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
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
 * Custom skill card displaying icon/logo, skill name, active status pill,
 * and blue Edit / red Delete icon actions with responsive mobile proportions.
 */
export function SkillCard({
  skill,
  onEdit,
  onDelete,
  isDeleting = false,
}: SkillCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const showImage = Boolean(skill.image) && !imageFailed;

  return (
    <Card
      padding="sm"
      interactive
      className="flex h-full flex-col justify-between gap-3 sm:p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          {showImage ? (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface p-1.5 sm:h-11 sm:w-11">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={skill.image}
                alt={skill.name}
                loading="lazy"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-contain"
              />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-xs font-semibold text-foreground sm:h-11 sm:w-11"
            >
              {getInitials(skill.name)}
            </span>
          )}

          <div className="min-w-0 space-y-1">
            <h3 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {skill.name}
            </h3>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:text-[11px] ${
                skill.isActive
                  ? "border-success/30 bg-success/15 text-success"
                  : "border-border bg-muted text-muted-foreground"
              }`}
            >
              {skill.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </div>

      {/* Edit (Blue) & Delete (Red) Icon Actions */}
      <CardFooter className="mt-0 justify-end gap-2 pt-2.5">
        {confirmingDelete ? (
          <div className="flex w-full items-center justify-between gap-1.5">
            <Button
              variant="tertiary"
              size="sm"
              disabled={isDeleting}
              onClick={() => setConfirmingDelete(false)}
              className="px-2 text-xs"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isDeleting}
              onClick={() => void onDelete(skill.id)}
              className="bg-destructive px-2.5 text-xs text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80"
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
              onClick={() => onEdit(skill)}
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
