"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
} from "@/features/projects/application/project-actions";
import type {
  Project,
  ProjectStatus,
} from "@/features/projects/domain/project";
import { ProjectCard } from "@/features/projects/presentation/project-card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Input } from "@/shared/components/ui/input";
import { Notification } from "@/shared/components/ui/notification";
import { SearchFilter } from "@/shared/components/ui/search-filter";

export interface ProjectsWorkspaceProps {
  initialProjects: Project[];
  initialError?: string;
}

interface ProjectFormState {
  title: string;
  description: string;
  imageUrl: string;
  status: ProjectStatus;
  tagsText: string;
  liveUrl: string;
  repoUrl: string;
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  description: "",
  imageUrl: "",
  status: "draft",
  tagsText: "",
  liveUrl: "",
  repoUrl: "",
};

function toFormState(project: Project): ProjectFormState {
  return {
    title: project.title,
    description: project.description,
    imageUrl: project.imageUrl,
    status: project.status,
    tagsText: project.tags.join(", "),
    liveUrl: project.liveUrl,
    repoUrl: project.repoUrl,
  };
}

function parseTags(tagsText: string): string[] {
  return tagsText
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

/**
 * Interactive Projects management screen with search/status filtering,
 * Add/Edit modal, custom `ProjectCard` grid, and delete handling.
 */
export function ProjectsWorkspace({
  initialProjects,
  initialError,
}: ProjectsWorkspaceProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    id: number;
    variant: "success" | "error";
    title: string;
    description?: string;
  } | null>(null);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) {
        setModalOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, modalOpen]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    const matchesStatus =
      statusFilter === "all" || project.status === statusFilter;
    if (!matchesStatus) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      project.title.toLowerCase().includes(normalizedQuery) ||
      project.description.toLowerCase().includes(normalizedQuery) ||
      project.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
    );
  });

  function openAddModal() {
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(project: Project) {
    setEditingProject(project);
    setForm(toFormState(project));
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (isSaving) {
      return;
    }
    setModalOpen(false);
    setEditingProject(null);
    setFormError(null);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const payload = {
      title: form.title,
      description: form.description,
      imageUrl: form.imageUrl,
      status: form.status,
      tags: parseTags(form.tagsText),
      liveUrl: form.liveUrl,
      repoUrl: form.repoUrl,
    };

    if (!payload.title.trim()) {
      setFormError("Project title is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingProject) {
        const result = await updateProjectAction({
          ...payload,
          id: editingProject.id,
        });

        if (!result.ok || !result.project) {
          setFormError(result.error ?? "Could not update project.");
          return;
        }

        const updated = result.project;
        setProjects((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setModalOpen(false);
        setEditingProject(null);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Project updated",
          description: `"${updated.title}" has been updated.`,
        });
      } else {
        const result = await createProjectAction(payload);

        if (!result.ok || !result.project) {
          setFormError(result.error ?? "Could not create project.");
          return;
        }

        const created = result.project;
        setProjects((prev) => [created, ...prev]);
        setModalOpen(false);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Project added",
          description: `"${created.title}" has been created.`,
        });
      }
    } catch {
      setFormError("Something went wrong while saving the project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const result = await deleteProjectAction(id);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete project.",
        });
        return;
      }

      setProjects((prev) => prev.filter((item) => item.id !== id));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Project deleted",
        description: "The project was removed from your portfolio.",
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete project right now.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== "all";

  return (
    <div className="flex flex-1 flex-col">
      {notice ? (
        <Notification
          key={notice.id}
          variant={notice.variant}
          title={notice.title}
          description={notice.description}
          onDismiss={() => setNotice(null)}
        />
      ) : null}

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Portfolio Content
            </p>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Projects
              </h1>
              <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
                {projects.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Search, create, update, and manage your portfolio projects.
            </p>
          </div>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search projects by title, stack, or description..."
          searchLabel="Search projects"
          filters={[
            {
              id: "project-status-filter",
              label: "Filter by status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { label: "All statuses", value: "all" },
                { label: "Published", value: "published" },
                { label: "Draft", value: "draft" },
              ],
            },
          ]}
          hasActiveFilters={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={openAddModal}
              className="w-full sm:w-auto"
            >
              Add Project
            </Button>
          }
        />

        {initialError ? (
          <ErrorState
            size="md"
            title="Could not load projects"
            message={initialError}
          />
        ) : filteredProjects.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              size="md"
              title="No matching projects"
              description="Try adjusting your search query or clearing the status filter."
              action={
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              size="lg"
              title="No projects yet"
              description="Add your first portfolio project with a cover image, description, and links."
              action={
                <Button variant="primary" size="md" onClick={openAddModal}>
                  Add Project
                </Button>
              }
            />
          )
        ) : (
          <section
            aria-label="Projects list"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={openEditModal}
                onDelete={handleDelete}
                isDeleting={deletingId === project.id}
              />
            ))}
          </section>
        )}
      </main>

      {/* Add / Edit & Update Project Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            aria-hidden="true"
            onClick={closeModal}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface-elevated p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="project-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {editingProject ? "Edit Project" : "Add Project"}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {editingProject
                    ? "Update project details and save your changes."
                    : "Fill in the details to create a new portfolio project."}
                </p>
              </div>

              <Button
                variant="tertiary"
                size="sm"
                disabled={isSaving}
                onClick={closeModal}
                aria-label="Close modal"
              >
                Close
              </Button>
            </div>

            <form
              onSubmit={(event) => void handleFormSubmit(event)}
              noValidate
              className="flex flex-col gap-4"
            >
              {formError ? (
                <ErrorState
                  size="sm"
                  title="Could not save project"
                  message={formError}
                />
              ) : null}

              <Input
                label="Project title"
                name="title"
                required
                placeholder="Portfolio Admin Dashboard"
                value={form.title}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="project-description"
                  className="text-sm font-medium leading-none text-foreground"
                >
                  Description
                </label>
                <textarea
                  id="project-description"
                  name="description"
                  rows={3}
                  placeholder="Short overview of what you built and the impact..."
                  value={form.description}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  className="w-full min-w-0 rounded-lg border border-border bg-surface-elevated px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 sm:text-sm"
                />
              </div>

              <Input
                label="Image URL"
                name="imageUrl"
                type="url"
                placeholder="https://example.com/project-cover.jpg"
                hint="Supports https:// URLs or local /images/... paths"
                value={form.imageUrl}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, imageUrl: event.target.value }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="project-status"
                    className="text-sm font-medium leading-none text-foreground"
                  >
                    Status
                  </label>
                  <select
                    id="project-status"
                    name="status"
                    value={form.status}
                    disabled={isSaving}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        status:
                          event.target.value === "published"
                            ? "published"
                            : "draft",
                      }))
                    }
                    className="h-11 w-full rounded-lg border border-border bg-surface-elevated px-3.5 text-base text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-10 sm:text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <Input
                  label="Tags"
                  name="tags"
                  placeholder="Next.js, TypeScript, Tailwind"
                  hint="Comma-separated"
                  value={form.tagsText}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      tagsText: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Live URL"
                  name="liveUrl"
                  type="url"
                  placeholder="https://myproject.com"
                  value={form.liveUrl}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      liveUrl: event.target.value,
                    }))
                  }
                />

                <Input
                  label="Repository URL"
                  name="repoUrl"
                  type="url"
                  placeholder="https://github.com/user/repo"
                  value={form.repoUrl}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      repoUrl: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button
                  variant="outlined"
                  size="md"
                  disabled={isSaving}
                  onClick={closeModal}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSaving}
                  className="w-full sm:w-auto"
                >
                  {editingProject ? "Update Project" : "Create Project"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
