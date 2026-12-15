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
  /** Deletes this project by unique `name` after inline confirmation. */
  onDelete: (name: string) => Promise<void> | void;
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
 * Custom portfolio project card displaying cover image, project type badge,
 * title, description, technologies, links, and Edit/Update + Delete controls.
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
  const visibleTechnologies = project.technologies.slice(0, 4);
  const extraTechCount = Math.max(
    0,
    project.technologies.length - visibleTechnologies.length,
  );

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
            alt={project.name}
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

        {project.projectType ? (
          <span className="absolute right-3 top-3 inline-flex items-center rounded-full border border-border bg-surface-elevated/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground backdrop-blur-sm">
            {project.projectType}
          </span>
        ) : null}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2.5">
          <div className="space-y-0.5">
            <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {project.name}
            </h3>
            {project.companyName ? (
              <p className="text-xs font-medium text-muted-foreground">
                {project.companyName}
              </p>
            ) : null}
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {project.description || "No description provided yet."}
          </p>

          {visibleTechnologies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {visibleTechnologies.map((tech, index) => (
                <span
                  key={`${tech}-${index}`}
                  className="rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {tech}
                </span>
              ))}
              {extraTechCount > 0 ? (
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  +{extraTechCount}
                </span>
              ) : null}
            </div>
          ) : null}

          {project.previewUrl || project.githubUrl ? (
            <div className="flex items-center gap-3 pt-1 text-xs font-medium">
              {project.previewUrl ? (
                <a
                  href={project.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline-offset-4 hover:underline"
                >
                  Live preview
                </a>
              ) : null}
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  GitHub
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Edit / Update & Delete Icon Controls */}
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
                onClick={() => void onDelete(project.name)}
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
                onClick={() => onEdit(project)}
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
      </div>
    </Card>
  );
}
