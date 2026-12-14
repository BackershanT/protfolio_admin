"use client";

import { useState } from "react";
import type { Project } from "@/features/projects/domain/project";
import { Button } from "@/shared/components/ui/button";
import { Card, CardFooter } from "@/shared/components/ui/card";

export interface ProjectCardProps {
  /** Project entity to render inside the card. */
  project: Project;
  /** Opens the edit/update flow for this project. */
  onEdit: (project: Project) => void;
  /** Deletes this project by ID after inline confirmation. */
  onDelete: (id: string) => Promise<void> | void;
  /** Disables card actions while this project is being deleted. */
  isDeleting?: boolean;
}

function ImagePlaceholderIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-8 w-8 text-muted-foreground/60"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  );
}

/**
 * Custom portfolio project card displaying project preview image, status badge,
 * description, tech tags, links, and Edit/Update + Delete controls.
 */
export function ProjectCard({
  project,
  onEdit,
  onDelete,
  isDeleting = false,
}: ProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const showImage = Boolean(project.imageUrl) && !imageFailed;
  const visibleTags = project.tags.slice(0, 4);
  const extraTagCount = Math.max(0, project.tags.length - visibleTags.length);

  return (
    <Card
      padding="none"
      interactive
      className="flex h-full flex-col overflow-hidden"
    >
      {/* Project Cover Image */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-muted">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.imageUrl}
            alt={project.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-surface px-4 text-center">
            <ImagePlaceholderIcon />
            <span className="text-xs text-muted-foreground">
              No preview image
            </span>
          </div>
        )}

        <span
          className={`absolute right-3 top-3 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize backdrop-blur-sm ${
            project.status === "published"
              ? "border-success/35 bg-surface-elevated/90 text-success"
              : "border-border bg-surface-elevated/90 text-muted-foreground"
          }`}
        >
          {project.status}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2.5">
          <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {project.title}
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {project.description || "No description provided yet."}
          </p>

          {visibleTags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {tag}
                </span>
              ))}
              {extraTagCount > 0 ? (
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  +{extraTagCount}
                </span>
              ) : null}
            </div>
          ) : null}

          {project.liveUrl || project.repoUrl ? (
            <div className="flex items-center gap-3 pt-1 text-xs font-medium">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline-offset-4 hover:underline"
                >
                  Live preview
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Source code
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Edit / Update & Delete Controls */}
        <CardFooter className="mt-4 pt-3">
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
                onClick={() => void onDelete(project.id)}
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
                onClick={() => onEdit(project)}
              >
                Edit
              </Button>
              <Button
                variant="tertiary"
                size="sm"
                disabled={isDeleting}
                onClick={() => setConfirmingDelete(true)}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                Delete
              </Button>
            </>
          )}
        </CardFooter>
      </div>
    </Card>
  );
}
