"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createSkillAction,
  deleteSkillAction,
  updateSkillAction,
} from "@/features/skills/application/skill-actions";
import type { Skill } from "@/features/skills/domain/skill";
import { SkillCard } from "@/features/skills/presentation/skill-card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Input } from "@/shared/components/ui/input";
import { Notification } from "@/shared/components/ui/notification";
import { SearchFilter } from "@/shared/components/ui/search-filter";

export interface SkillsWorkspaceProps {
  initialSkills: Skill[];
  initialError?: string;
}

interface SkillFormState {
  name: string;
  image: string;
  isActive: boolean;
}

const EMPTY_FORM: SkillFormState = {
  name: "",
  image: "",
  isActive: true,
};

function toFormState(skill: Skill): SkillFormState {
  return {
    name: skill.name,
    image: skill.image,
    isActive: skill.isActive,
  };
}

/**
 * Interactive Skills management screen with search & status filtering,
 * Add/Edit modal, responsive `SkillCard` grid (2-col mobile, 3-col tablet, 4-col desktop),
 * and delete handling.
 */
export function SkillsWorkspace({
  initialSkills,
  initialError,
}: SkillsWorkspaceProps) {
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [form, setForm] = useState<SkillFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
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
  const filteredSkills = skills.filter((skill) => {
    if (statusFilter === "active" && !skill.isActive) {
      return false;
    }
    if (statusFilter === "inactive" && skill.isActive) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return skill.name.toLowerCase().includes(normalizedQuery);
  });

  function openAddModal() {
    setEditingSkill(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(skill: Skill) {
    setEditingSkill(skill);
    setForm(toFormState(skill));
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (isSaving) {
      return;
    }
    setModalOpen(false);
    setEditingSkill(null);
    setFormError(null);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!form.name.trim()) {
      setFormError("Skill name is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingSkill) {
        const result = await updateSkillAction({
          ...form,
          id: editingSkill.id,
        });

        if (!result.ok || !result.skill) {
          setFormError(result.error ?? "Could not update skill.");
          return;
        }

        const updated = result.skill;
        setSkills((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setModalOpen(false);
        setEditingSkill(null);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Skill updated",
          description: `"${updated.name}" has been updated.`,
        });
      } else {
        const result = await createSkillAction(form);

        if (!result.ok || !result.skill) {
          setFormError(result.error ?? "Could not create skill.");
          return;
        }

        const created = result.skill;
        setSkills((prev) => [created, ...prev]);
        setModalOpen(false);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Skill added",
          description: `"${created.name}" has been added to your skills.`,
        });
      }
    } catch {
      setFormError("Something went wrong while saving the skill.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    try {
      const result = await deleteSkillAction(id);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete skill.",
        });
        return;
      }

      setSkills((prev) => prev.filter((item) => item.id !== id));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Skill deleted",
        description: "The skill was removed from your portfolio.",
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete skill right now.",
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
                Skills
              </h1>
              <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
                {skills.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Search, add, update, and manage your technical skills.
            </p>
          </div>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search skills by name..."
          searchLabel="Search skills"
          filters={[
            {
              id: "skill-status-filter",
              label: "Filter by status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { label: "All skills", value: "all" },
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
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
              Add Skill
            </Button>
          }
        />

        {initialError ? (
          <ErrorState
            size="md"
            title="Could not load skills"
            message={initialError}
          />
        ) : filteredSkills.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              size="md"
              title="No matching skills"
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
              title="No skills yet"
              description="Add your first technology or tool with an icon and status."
              action={
                <Button variant="primary" size="md" onClick={openAddModal}>
                  Add Skill
                </Button>
              }
            />
          )
        ) : (
          <section
            aria-label="Skills list"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
          >
            {filteredSkills.map((skill, index) => (
              <SkillCard
                key={skill.id || `skill-${index}`}
                skill={skill}
                onEdit={openEditModal}
                onDelete={handleDelete}
                isDeleting={deletingId === skill.id}
              />
            ))}
          </section>
        )}
      </main>

      {/* Add / Edit & Update Skill Modal */}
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
            aria-labelledby="skill-modal-title"
            className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface-elevated p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="skill-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {editingSkill ? "Edit Skill" : "Add Skill"}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {editingSkill
                    ? "Update skill name, icon URL, or active status."
                    : "Add a new technology or skill to your portfolio."}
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
                  title="Could not save skill"
                  message={formError}
                />
              ) : null}

              <Input
                label="Skill name"
                name="name"
                required
                placeholder="TypeScript"
                value={form.name}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
              />

              <Input
                label="Icon URL"
                name="image"
                type="url"
                placeholder="https://example.com/icons/typescript.svg"
                hint="Supports https:// URLs or local /images/... paths"
                value={form.image}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, image: event.target.value }))
                }
              />

              <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-foreground sm:h-10">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      isActive: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                Active on portfolio
              </label>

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
                  {editingSkill ? "Update Skill" : "Create Skill"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
