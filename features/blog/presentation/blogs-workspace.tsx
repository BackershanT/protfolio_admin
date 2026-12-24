"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createBlogAction,
  deleteBlogAction,
  updateBlogAction,
} from "@/features/blog/application/blog-actions";
import type { BlogPost } from "@/features/blog/domain/blog";
import { BlogCard } from "@/features/blog/presentation/blog-card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Input } from "@/shared/components/ui/input";
import { Notification } from "@/shared/components/ui/notification";
import { SearchFilter } from "@/shared/components/ui/search-filter";

export interface BlogsWorkspaceProps {
  initialBlogs: BlogPost[];
  initialError?: string;
}

interface BlogFormState {
  title: string;
  date: string;
  time: string;
  imageUrl: string;
  technologiesText: string;
  description: string;
}

function getDefaultForm(): BlogFormState {
  return {
    title: "",
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toISOString().slice(11, 19),
    imageUrl: "",
    technologiesText: "",
    description: "",
  };
}

function toFormState(blog: BlogPost): BlogFormState {
  return {
    title: blog.title,
    date: blog.date,
    time: blog.time,
    imageUrl: blog.imageUrl,
    technologiesText: blog.technologies.join(", "),
    description: blog.description,
  };
}

function parseTags(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Interactive Blog management workspace with search & tag filtering,
 * Add/Edit modal, responsive `BlogCard` grid, and delete handling.
 */
export function BlogsWorkspace({
  initialBlogs,
  initialError,
}: BlogsWorkspaceProps) {
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs);
  const [searchQuery, setSearchQuery] = useState("");
  const [techFilter, setTechFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<BlogFormState>(getDefaultForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingTitle, setDeletingTitle] = useState<string | null>(null);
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

  const availableTechnologies = Array.from(
    new Set(
      blogs.flatMap((blog) =>
        blog.technologies.map((tech) => tech.trim()).filter(Boolean),
      ),
    ),
  ).sort();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBlogs = blogs.filter((blog) => {
    const matchesTech =
      techFilter === "all" || blog.technologies.includes(techFilter);
    if (!matchesTech) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      blog.title.toLowerCase().includes(normalizedQuery) ||
      blog.description.toLowerCase().includes(normalizedQuery) ||
      blog.technologies.some((tech) =>
        tech.toLowerCase().includes(normalizedQuery),
      )
    );
  });

  function openAddModal() {
    setEditingBlog(null);
    setForm(getDefaultForm());
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(blog: BlogPost) {
    setEditingBlog(blog);
    setForm(toFormState(blog));
    setFormError(null);
    setModalOpen(true);
  }

  function closeModal() {
    if (isSaving) {
      return;
    }
    setModalOpen(false);
    setEditingBlog(null);
    setFormError(null);
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const payload = {
      title: form.title,
      date: form.date,
      time: form.time,
      imageUrl: form.imageUrl,
      technologies: parseTags(form.technologiesText),
      description: form.description,
    };

    if (!payload.title.trim()) {
      setFormError("Blog title is required.");
      return;
    }
    if (!payload.description.trim()) {
      setFormError("Blog content is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingBlog) {
        const result = await updateBlogAction({
          ...payload,
          originalTitle: editingBlog.title,
        });

        if (!result.ok || !result.blog) {
          setFormError(result.error ?? "Could not update blog post.");
          return;
        }

        const updated = result.blog;
        setBlogs((prev) =>
          prev.map((item) =>
            item.title === editingBlog.title ? updated : item,
          ),
        );
        setModalOpen(false);
        setEditingBlog(null);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Blog updated",
          description: `"${updated.title}" has been updated.`,
        });
      } else {
        const result = await createBlogAction(payload);

        if (!result.ok || !result.blog) {
          setFormError(result.error ?? "Could not create blog post.");
          return;
        }

        const created = result.blog;
        setBlogs((prev) => [created, ...prev]);
        setModalOpen(false);
        setNotice({
          id: Date.now(),
          variant: "success",
          title: "Blog published",
          description: `"${created.title}" has been added.`,
        });
      }
    } catch {
      setFormError("Something went wrong while saving the blog post.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(title: string) {
    setDeletingTitle(title);
    try {
      const result = await deleteBlogAction(title);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete blog post.",
        });
        return;
      }

      setBlogs((prev) => prev.filter((item) => item.title !== title));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Blog deleted",
        description: `"${title}" was removed.`,
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete blog post right now.",
      });
    } finally {
      setDeletingTitle(null);
    }
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || techFilter !== "all";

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
                Blog
              </h1>
              <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
                {blogs.length}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Write, search, edit, and manage your portfolio articles.
            </p>
          </div>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search articles by title, tags, or content..."
          searchLabel="Search blogs"
          filters={[
            {
              id: "blog-tech-filter",
              label: "Filter by technology",
              value: techFilter,
              onChange: setTechFilter,
              options: [
                { label: "All topics", value: "all" },
                ...availableTechnologies.map((tech) => ({
                  label: tech,
                  value: tech,
                })),
              ],
            },
          ]}
          hasActiveFilters={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setTechFilter("all");
          }}
          actions={
            <Button
              variant="primary"
              size="md"
              onClick={openAddModal}
              className="w-full sm:w-auto"
            >
              Add Post
            </Button>
          }
        />

        {initialError ? (
          <ErrorState
            size="md"
            title="Could not load blog posts"
            message={initialError}
          />
        ) : filteredBlogs.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              size="md"
              title="No matching articles"
              description="Try adjusting your search query or clearing the topic filter."
              action={
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => {
                    setSearchQuery("");
                    setTechFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              size="lg"
              title="No blog posts yet"
              description="Create your first technical article with a cover image and tags."
              action={
                <Button variant="primary" size="md" onClick={openAddModal}>
                  Add Post
                </Button>
              }
            />
          )
        ) : (
          <section
            aria-label="Blog posts list"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {filteredBlogs.map((blog, index) => (
              <BlogCard
                key={blog.title || `blog-${index}`}
                blog={blog}
                onEdit={openEditModal}
                onDelete={handleDelete}
                isDeleting={deletingTitle === blog.title}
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
            aria-labelledby="blog-modal-title"
            className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface-elevated p-5 shadow-xl sm:max-w-xl sm:rounded-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="blog-modal-title"
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {editingBlog ? "Edit Blog Post" : "Add Blog Post"}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {editingBlog
                    ? "Update the article details and markdown body."
                    : "Publish a new technical article to your portfolio."}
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
                  title="Could not save blog post"
                  message={formError}
                />
              ) : null}

              <Input
                label="Blog title"
                name="title"
                required
                placeholder="Building Real-Time Apps with Next.js"
                value={form.title}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, title: event.target.value }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Publish date"
                  name="date"
                  type="date"
                  value={form.date}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, date: event.target.value }))
                  }
                />

                <Input
                  label="Publish time"
                  name="time"
                  placeholder="14:40:11"
                  value={form.time}
                  disabled={isSaving}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, time: event.target.value }))
                  }
                />
              </div>

              <Input
                label="Cover image URL"
                name="imageUrl"
                type="url"
                placeholder="https://example.com/blog-cover.jpg"
                value={form.imageUrl}
                disabled={isSaving}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, imageUrl: event.target.value }))
                }
              />

              <Input
                label="Technologies"
                name="technologies"
                placeholder="Flutter, Dart, WebSockets"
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

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="blog-description"
                  className="text-sm font-medium leading-none text-foreground"
                >
                  Article content (Markdown)
                  <span aria-hidden="true" className="ml-1 text-destructive">
                    *
                  </span>
                </label>
                <textarea
                  id="blog-description"
                  name="description"
                  rows={6}
                  required
                  placeholder="# Article Title&#10;&#10;Write your article markdown here..."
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
                  {editingBlog ? "Update Post" : "Publish Post"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
