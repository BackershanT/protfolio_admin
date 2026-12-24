import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BlogPost } from "@/features/blog/domain/blog";

const actionMocks = vi.hoisted(() => ({
  createBlogAction: vi.fn(),
  updateBlogAction: vi.fn(),
  deleteBlogAction: vi.fn(),
}));

vi.mock("@/features/blog/application/blog-actions", () => ({
  createBlogAction: actionMocks.createBlogAction,
  updateBlogAction: actionMocks.updateBlogAction,
  deleteBlogAction: actionMocks.deleteBlogAction,
}));

import { BlogsWorkspace } from "@/features/blog/presentation/blogs-workspace";

const INITIAL_BLOGS: BlogPost[] = [
  {
    title: "Building Real-Time Apps",
    date: "2026-09-05",
    time: "14:40:11",
    technologies: ["Flutter", "Socket.IO"],
    description: "# Intro\n\nReal-time updates.",
    imageUrl: "/login-showcase.jpg",
  },
  {
    title: "Next.js 16 Architecture",
    date: "2026-08-18",
    time: "13:04:36",
    technologies: ["Next.js", "TypeScript"],
    description: "Clean Architecture patterns.",
    imageUrl: "",
  },
];

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("BlogsWorkspace", () => {
  it("filters blog posts by search query and technology", () => {
    render(<BlogsWorkspace initialBlogs={INITIAL_BLOGS} />);

    expect(screen.getByText("Building Real-Time Apps")).toBeDefined();
    expect(screen.getByText("Next.js 16 Architecture")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search blogs"), {
      target: { value: "Next.js" },
    });

    expect(screen.queryByText("Building Real-Time Apps")).toBeNull();
    expect(screen.getByText("Next.js 16 Architecture")).toBeDefined();
  });

  it("creates, updates, and deletes a blog post", async () => {
    actionMocks.createBlogAction.mockResolvedValue({
      ok: true,
      blog: {
        title: "New Article",
        date: "2026-12-15",
        time: "10:00:00",
        technologies: ["React"],
        description: "Article content",
        imageUrl: "",
      },
    });
    actionMocks.updateBlogAction.mockResolvedValue({
      ok: true,
      blog: {
        ...INITIAL_BLOGS[0],
        title: "Building Real-Time Apps v2",
      },
    });
    actionMocks.deleteBlogAction.mockResolvedValue({ ok: true });

    render(<BlogsWorkspace initialBlogs={[INITIAL_BLOGS[0]]} />);

    // Add
    fireEvent.click(screen.getByRole("button", { name: /add post/i }));
    fireEvent.change(screen.getByLabelText(/blog title/i), {
      target: { value: "New Article" },
    });
    fireEvent.change(screen.getByLabelText(/article content/i), {
      target: { value: "Article content" },
    });
    fireEvent.click(screen.getByRole("button", { name: /publish post/i }));
    expect(await screen.findByText("New Article")).toBeDefined();

    // Edit
    fireEvent.click(screen.getAllByRole("button", { name: /^edit$/i })[1]);
    fireEvent.change(screen.getByLabelText(/blog title/i), {
      target: { value: "Building Real-Time Apps v2" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update post/i }));
    expect(await screen.findByText("Building Real-Time Apps v2")).toBeDefined();

    // Delete
    fireEvent.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));
    await waitFor(() => {
      expect(actionMocks.deleteBlogAction).toHaveBeenCalledTimes(1);
    });
  });
});
