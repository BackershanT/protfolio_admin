"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createAboutFeatureAction,
  deleteAboutFeatureAction,
  updateAboutFeatureAction,
} from "@/features/about/application/about-actions";
import type { AboutFeature } from "@/features/about/domain/about";
import { AboutCard } from "@/features/about/presentation/about-card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Input } from "@/shared/components/ui/input";
import { Notification } from "@/shared/components/ui/notification";
import { SearchFilter } from "@/shared/components/ui/search-filter";

export interface AboutWorkspaceProps {
  initialFeatures: AboutFeature[];
  initialError?: string;
}

interface AboutFormState {
  title: string;
  description: string;
  iconName: string;
  sortOrder: number;
}

function getDefaultForm(nextOrder: number): AboutFormState {
  return {
    title: "",
    description: "",
    iconName: "code",
    sortOrder: nextOrder,
  };
}

function toFormState(feature: AboutFeature): AboutFormState {
  return {
    title: feature.title,
    description: feature.description,
    iconName: feature.iconName,
    sortOrder: feature.sortOrder,
  };
}

/**
 * Interactive About Me management workspace with search, Add/Edit modal,
 * responsive `AboutCard` grid ordered by `sortOrder`, and delete handling.
 */
export function AboutWorkspace({
  initialFeatures,
  initialError,
}: AboutWorkspaceProps) {
  const [features, setFeatures] = useState<AboutFeature[]>(initialFeatures);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<AboutFeature | null>(
    null,
  );
  const [form, setForm] = useState<AboutFormState>(() =>
    getDefaultForm(initialFeatures.length + 1),
  );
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
  const filteredFeatures = [...features]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter((item) => {
      if (!normalizedQuery) {
        return true;
      }

      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.iconName.toLowerCase().includes(normalizedQuery)
      );
    });

  function openAddModal() {
    setEditingFeature(null);
    setForm(getDefaultForm(features.length + 1));
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(feature: AboutFeature) {
    setEditingFeature(feature);
    setForm(toFormState(feature));
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (isSaving) {
      return;
    }
    setModalOpen(false);
    setEditingFeature(null);
    setFormError(null);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError("Title is required.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Description is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingFeature) {
        const result = await updateAboutFeatureAction({
          ...form,
          id: editingFeature.id,
        });

        if (!result.ok || !result.feature) {
          setFormError(result.error ?? "Could not update highlight.");
          return;
        }

        const updated = result.feature;
        setFeatures((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setModalOpen(false);
        setEditingFeature(null);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Highlight updated",
          description: `"${updated.title}" has been updated.`,
        });
      } else {
        const result = await createAboutFeatureAction(form);

        if (!result.ok || !result.feature) {
          setFormError(result.error ?? "Could not create highlight.");
          return;
        }

        const created = result.feature;
        setFeatures((prev) => [...prev, created]);
        setModalOpen(false);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Highlight added",
          description: `"${created.title}" has been added.`,
        });
      }
    } catch {
      setFormError("Something went wrong while saving the highlight.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const result = await deleteAboutFeatureAction(id);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete highlight.",
        });
        return;
      }

      setFeatures((prev) => prev.filter((item) => item.id !== id));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Highlight deleted",
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete highlight right now.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  const hasActiveSearch = searchQuery.trim().length > 0;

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
        <header className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Portfolio Profile
          </p>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              About Me
            </h1>
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
              {features.length}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your About Me capability highlights, icons, and display order.
          </p>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search highlights by title, description, or icon..."
          searchLabel="Search highlights"
          hasActiveFilters={hasActiveSearch}
          onReset={() => setSearchQuery("")}
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={openAddModal}
              className="w-full sm:w-auto"
            >
              Add Highlight
            </Button>
          }
        />

        {initialError ? (
          <ErrorState
            size="md"
            title="Could not load About Me highlights"
            message={initialError}
          />
        ) : filteredFeatures.length === 0 ? (
          hasActiveSearch ? (
            <EmptyState
              size="md"
              title="No matching highlights"
              description="Try adjusting your search query."
              action={
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => setSearchQuery("")}
                >
                  Clear search
                </Button>
              }
            />
          ) : (
            <EmptyState
              size="lg"
              title="No About Me highlights yet"
              description="Add capability pillars describing your core engineering strengths."
              action={
                <Button variant="primary" size="md" onClick={openAddModal}>
                  Add Highlight
                </Button>
              }
            />
          )
        ) : (
          <section
            aria-label="About Me highlights list"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {filteredFeatures.map((feature, index) => (
              <AboutCard
                key={feature.id || `about-${index}`}
                feature={feature}
                onEdit={openEditModal}
                onDelete={handleDelete}
                isDeleting={deletingId === feature.id}
              />
            ))}
          </section>
        )}
      </main>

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
            aria-labelledby="about-modal-title"
            className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface-elevated p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="about-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {editingFeature ? "Edit Highlight" : "Add Highlight"}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {editingFeature
                    ? "Update your About Me highlight details."
                    : "Create a new highlight card for your About Me section."}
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
                  title="Could not save highlight"
                  message={formError}
                />
              ) : null}

              <Input
                label="Title"
                name="title"
                required
                placeholder="Fullstack & Web Engineering"
                value={form.title}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="about-description"
                  className="text-sm font-medium leading-none text-foreground"
                >
                  Description
                  <span aria-hidden="true" className="ml-1 text-destructive">
                    *
                  </span>
                </label>
                <textarea
                  id="about-description"
                  name="description"
                  rows={3}
                  required
                  placeholder="Describe this core area of expertise..."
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

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Icon name"
                  name="iconName"
                  placeholder="code"
                  hint="e.g. code, phone_android, palette"
                  value={form.iconName}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      iconName: event.target.value,
                    }))
                  }
                />

                <Input
                  label="Sort order"
                  name="sortOrder"
                  type="number"
                  min={1}
                  max={999}
                  value={String(form.sortOrder)}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      sortOrder: Number(event.target.value) || 1,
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
                  {editingFeature ? "Update Highlight" : "Create Highlight"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
