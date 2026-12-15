"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  updateTestimonialAction,
} from "@/features/testimonials/application/testimonial-actions";
import type { Testimonial } from "@/features/testimonials/domain/testimonial";
import { TestimonialCard } from "@/features/testimonials/presentation/testimonial-card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Input } from "@/shared/components/ui/input";
import { Notification } from "@/shared/components/ui/notification";
import { SearchFilter } from "@/shared/components/ui/search-filter";

export interface TestimonialsWorkspaceProps {
  initialTestimonials: Testimonial[];
  initialError?: string;
}

interface TestimonialFormState {
  name: string;
  role: string;
  company: string;
  content: string;
  avatarUrl: string;
  rating: number;
  isFeatured: boolean;
}

const EMPTY_FORM: TestimonialFormState = {
  name: "",
  role: "",
  company: "",
  content: "",
  avatarUrl: "",
  rating: 5,
  isFeatured: true,
};

function toFormState(testimonial: Testimonial): TestimonialFormState {
  return {
    name: testimonial.name,
    role: testimonial.role,
    company: testimonial.company,
    content: testimonial.content,
    avatarUrl: testimonial.avatarUrl,
    rating: testimonial.rating,
    isFeatured: testimonial.isFeatured,
  };
}

/**
 * Interactive Testimonials management screen with search & featured filter,
 * Add/Edit modal, custom `TestimonialCard` grid, and delete handling across mobile, tablet, and desktop.
 */
export function TestimonialsWorkspace({
  initialTestimonials,
  initialError,
}: TestimonialsWorkspaceProps) {
  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(initialTestimonials);
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] =
    useState<Testimonial | null>(null);
  const [form, setForm] = useState<TestimonialFormState>(EMPTY_FORM);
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
  const filteredTestimonials = testimonials.filter((item) => {
    if (featuredFilter === "featured" && !item.isFeatured) {
      return false;
    }
    if (featuredFilter === "standard" && item.isFeatured) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.role.toLowerCase().includes(normalizedQuery) ||
      item.company.toLowerCase().includes(normalizedQuery) ||
      item.content.toLowerCase().includes(normalizedQuery)
    );
  });

  function openAddModal() {
    setEditingTestimonial(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(testimonial: Testimonial) {
    setEditingTestimonial(testimonial);
    setForm(toFormState(testimonial));
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (isSaving) {
      return;
    }
    setModalOpen(false);
    setEditingTestimonial(null);
    setFormError(null);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!form.name.trim()) {
      setFormError("Author name is required.");
      return;
    }
    if (!form.content.trim()) {
      setFormError("Testimonial quote is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingTestimonial) {
        const result = await updateTestimonialAction({
          ...form,
          id: editingTestimonial.id,
        });

        if (!result.ok || !result.testimonial) {
          setFormError(result.error ?? "Could not update testimonial.");
          return;
        }

        const updated = result.testimonial;
        setTestimonials((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        setModalOpen(false);
        setEditingTestimonial(null);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Testimonial updated",
          description: `Testimonial from "${updated.name}" has been updated.`,
        });
      } else {
        const result = await createTestimonialAction(form);

        if (!result.ok || !result.testimonial) {
          setFormError(result.error ?? "Could not create testimonial.");
          return;
        }

        const created = result.testimonial;
        setTestimonials((prev) => [created, ...prev]);
        setModalOpen(false);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Testimonial added",
          description: `Testimonial from "${created.name}" has been created.`,
        });
      }
    } catch {
      setFormError("Something went wrong while saving the testimonial.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    try {
      const result = await deleteTestimonialAction(id);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete testimonial.",
        });
        return;
      }

      setTestimonials((prev) => prev.filter((item) => item.id !== id));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Testimonial deleted",
        description: "The testimonial was removed from your portfolio.",
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete testimonial right now.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || featuredFilter !== "all";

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
                Testimonials
              </h1>
              <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
                {testimonials.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Search, add, edit, update, and manage client testimonials.
            </p>
          </div>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search testimonials by name, role, company, or quote..."
          searchLabel="Search testimonials"
          filters={[
            {
              id: "testimonial-featured-filter",
              label: "Filter by visibility",
              value: featuredFilter,
              onChange: setFeaturedFilter,
              options: [
                { label: "All testimonials", value: "all" },
                { label: "Featured", value: "featured" },
                { label: "Standard", value: "standard" },
              ],
            },
          ]}
          hasActiveFilters={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setFeaturedFilter("all");
          }}
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={openAddModal}
              className="w-full sm:w-auto"
            >
              Add Testimonial
            </Button>
          }
        />

        {initialError ? (
          <ErrorState
            size="md"
            title="Could not load testimonials"
            message={initialError}
          />
        ) : filteredTestimonials.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              size="md"
              title="No matching testimonials"
              description="Try adjusting your search query or clearing the filter."
              action={
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => {
                    setSearchQuery("");
                    setFeaturedFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              size="lg"
              title="No testimonials yet"
              description="Add client feedback with their role, company, rating, and quote."
              action={
                <Button variant="primary" size="md" onClick={openAddModal}>
                  Add Testimonial
                </Button>
              }
            />
          )
        ) : (
          <section
            aria-label="Testimonials list"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {filteredTestimonials.map((item, index) => (
              <TestimonialCard
                key={item.id || `testimonial-${index}`}
                testimonial={item}
                onEdit={openEditModal}
                onDelete={handleDelete}
                isDeleting={deletingId === item.id}
              />
            ))}
          </section>
        )}
      </main>

      {/* Add / Edit & Update Testimonial Modal */}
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
            aria-labelledby="testimonial-modal-title"
            className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface-elevated p-5 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="testimonial-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {editingTestimonial ? "Edit Testimonial" : "Add Testimonial"}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {editingTestimonial
                    ? "Update client details and quote, then save your changes."
                    : "Add a new client endorsement to your portfolio."}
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
                  title="Could not save testimonial"
                  message={formError}
                />
              ) : null}

              <Input
                label="Author name"
                name="name"
                required
                placeholder="Biby Chacko"
                value={form.name}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Role"
                  name="role"
                  placeholder="Senior Developer"
                  value={form.role}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, role: event.target.value }))
                  }
                />

                <Input
                  label="Company"
                  name="company"
                  placeholder="Techmindz Pvt Ltd"
                  value={form.company}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      company: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="testimonial-content"
                  className="text-sm font-medium leading-none text-foreground"
                >
                  Quote
                  <span aria-hidden="true" className="ml-1 text-destructive">
                    *
                  </span>
                </label>
                <textarea
                  id="testimonial-content"
                  name="content"
                  rows={4}
                  required
                  placeholder="Share what the client said about working together..."
                  value={form.content}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      content: event.target.value,
                    }))
                  }
                  className="w-full min-w-0 rounded-lg border border-border bg-surface-elevated px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 sm:text-sm"
                />
              </div>

              <Input
                label="Avatar URL"
                name="avatarUrl"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                hint="Supports https:// URLs or local /images/... paths"
                value={form.avatarUrl}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    avatarUrl: event.target.value,
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="testimonial-rating"
                    className="text-sm font-medium leading-none text-foreground"
                  >
                    Rating
                  </label>
                  <select
                    id="testimonial-rating"
                    name="rating"
                    value={form.rating}
                    disabled={isSaving}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        rating: Number(event.target.value) || 5,
                      }))
                    }
                    className="h-11 w-full rounded-lg border border-border bg-surface-elevated px-3.5 text-base text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-10 sm:text-sm"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>

                <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-foreground sm:h-10">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={form.isFeatured}
                    disabled={isSaving}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        isFeatured: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                  Featured on portfolio
                </label>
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
                  {editingTestimonial
                    ? "Update Testimonial"
                    : "Create Testimonial"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
