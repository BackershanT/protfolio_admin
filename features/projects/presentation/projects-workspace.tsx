"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
} from "@/features/projects/application/project-actions";
import type { Project } from "@/features/projects/domain/project";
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
  name: string;
  description: string;
  imageUrl: string;
  projectType: string;
  companyName: string;
  technologiesText: string;
  previewUrl: string;
  githubUrl: string;
  readMe: string;
}

const EMPTY_FORM: ProjectFormState = {
  name: "",
  description: "",
  imageUrl: "",
  projectType: "Website",
  companyName: "",
  technologiesText: "",
  previewUrl: "",
  githubUrl: "",
  readMe: "",
};

function toFormState(project: Project): ProjectFormState {
  return {
    name: project.name,
    description: project.description,
    imageUrl: project.imageUrl,
    projectType: project.projectType || "Website",
    companyName: project.companyName,
    technologiesText: project.technologies.join(", "),
    previewUrl: project.previewUrl,
    githubUrl: project.githubUrl,
    readMe: project.readMe,
  };
}

function parseTechnologies(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Interactive Projects management screen with search/type filtering,
 * Add/Edit modal, custom `ProjectCard` grid, and delete handling.
 */
export function ProjectsWorkspace({
  initialProjects,
  initialError,
}: ProjectsWorkspaceProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);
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

  const availableTypes = Array.from(
    new Set(
      projects
        .map((project) => project.projectType.trim())
        .filter((type) => type.length > 0),
    ),
  ).sort();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    const matchesType =
      typeFilter === "all" || project.projectType === typeFilter;
    if (!matchesType) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      project.name.toLowerCase().includes(normalizedQuery) ||
      project.description.toLowerCase().includes(normalizedQuery) ||
      project.companyName.toLowerCase().includes(normalizedQuery) ||
      project.technologies.some((tech) =>
        tech.toLowerCase().includes(normalizedQuery),
      )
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
      name: form.name,
      description: form.description,
      imageUrl: form.imageUrl,
      projectType: form.projectType,
      companyName: form.companyName,
      technologies: parseTechnologies(form.technologiesText),
      previewUrl: form.previewUrl,
      githubUrl: form.githubUrl,
      readMe: form.readMe,
    };

    if (!payload.name.trim()) {
      setFormError("Project name is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingProject) {
        const result = await updateProjectAction({
          ...payload,
          originalName: editingProject.name,
        });

        if (!result.ok || !result.project) {
          setFormError(result.error ?? "Could not update project.");
          return;
        }

        const updated = result.project;
        setProjects((prev) =>
          prev.map((item) =>
            item.name === editingProject.name ? updated : item,
          ),
        );
        setModalOpen(false);
        setEditingProject(null);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Project updated",
          description: `"${updated.name}" has been updated.`,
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
          description: `"${created.name}" has been created.`,
        });
      }
    } catch {
      setFormError("Something went wrong while saving the project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(name: string) {
    setDeletingName(name);
    try {
      const result = await deleteProjectAction(name);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete project.",
        });
        return;
      }

      setProjects((prev) => prev.filter((item) => item.name !== name));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Project deleted",
        description: `"${name}" was removed from your portfolio.`,
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete project right now.",
      });
    } finally {
      setDeletingName(null);
    }
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || typeFilter !== "all";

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
              Search, add, edit, update, and delete your portfolio projects.
            </p>
          </div>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search projects by name, tech, or description..."
          searchLabel="Search projects"
          filters={[
            {
              id: "project-type-filter",
              label: "Filter by type",
              value: typeFilter,
              onChange: setTypeFilter,
              options: [
                { label: "All types", value: "all" },
                ...availableTypes.map((type) => ({ label: type, value: type })),
              ],
            },
          ]}
          hasActiveFilters={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setTypeFilter("all");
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
              description="Try adjusting your search query or clearing the type filter."
              action={
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => {
                    setSearchQuery("");
                    setTypeFilter("all");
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
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.name || `project-${index}`}
                project={project}
                onEdit={openEditModal}
                onDelete={handleDelete}
                isDeleting={deletingName === project.name}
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
                label="Project name"
                name="name"
                required
                placeholder="Portfolio Admin Dashboard"
                value={form.name}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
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
                placeholder="https://example.com/project-cover.png"
                hint="Supports https:// URLs or local /images/... paths"
                value={form.imageUrl}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, imageUrl: event.target.value }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Project type"
                  name="projectType"
                  placeholder="Website"
                  value={form.projectType}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      projectType: event.target.value,
                    }))
                  }
                />

                <Input
                  label="Company"
                  name="companyName"
                  placeholder="self"
                  value={form.companyName}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      companyName: event.target.value,
                    }))
                  }
                />
              </div>

              <Input
                label="Technologies"
                name="technologies"
                placeholder="Next.js, TypeScript, Tailwind"
                hint="Comma-separated"
                value={form.technologiesText}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    technologiesText: event.target.value,
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Preview URL"
                  name="previewUrl"
                  type="url"
                  placeholder="https://myproject.com"
                  value={form.previewUrl}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      previewUrl: event.target.value,
                    }))
                  }
                />

                <Input
                  label="GitHub URL"
                  name="githubUrl"
                  type="url"
                  placeholder="https://github.com/user/repo"
                  value={form.githubUrl}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      githubUrl: event.target.value,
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
