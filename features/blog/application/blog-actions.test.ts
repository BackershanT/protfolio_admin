import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  createBlogInSupabase: vi.fn(),
  updateBlogInSupabase: vi.fn(),
  deleteBlogInSupabase: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: mocks.cookies,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mocks.getUser,
    },
  }),
}));

vi.mock("@/features/blog/infrastructure/supabase-blog-repository", () => ({
  createBlogInSupabase: mocks.createBlogInSupabase,
  updateBlogInSupabase: mocks.updateBlogInSupabase,
  deleteBlogInSupabase: mocks.deleteBlogInSupabase,
}));

import {
  createBlogAction,
  deleteBlogAction,
  updateBlogAction,
} from "@/features/blog/application/blog-actions";

describe("blog-actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookies.mockResolvedValue({
      getAll: () => [],
      set: vi.fn(),
    });
    mocks.getUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "admin@portfolio.dev" } },
    });
  });

  it("blocks unauthenticated blog mutations", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await createBlogAction({
      title: "Hello",
      date: "2026-12-15",
      time: "12:00:00",
      technologies: [],
      description: "Body",
      imageUrl: "",
    });

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.createBlogInSupabase).not.toHaveBeenCalled();
  });

  it("validates required content and safe cover image URL", async () => {
    const badUrl = await createBlogAction({
      title: "Post",
      date: "2026-12-15",
      time: "12:00:00",
      technologies: [],
      description: "Markdown body",
      imageUrl: "javascript:alert(1)",
    });

    expect(badUrl).toEqual({
      ok: false,
      error: "Cover image URL must start with https://, http://, or /.",
    });
    expect(mocks.createBlogInSupabase).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes blog posts and revalidates routes", async () => {
    const sample = {
      title: "Socket.IO Guide",
      date: "2026-12-15",
      time: "12:00:00",
      technologies: ["Flutter", "Dart"],
      description: "# Guide",
      imageUrl: "/cover.jpg",
    };

    mocks.createBlogInSupabase.mockResolvedValue({ blog: sample });
    mocks.updateBlogInSupabase.mockResolvedValue({
      blog: { ...sample, title: "Socket.IO v2" },
    });
    mocks.deleteBlogInSupabase.mockResolvedValue({ ok: true });

    const created = await createBlogAction(sample);
    expect(created.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/blog");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const updated = await updateBlogAction({
      ...sample,
      originalTitle: "Socket.IO Guide",
      title: "Socket.IO v2",
    });
    expect(updated.ok).toBe(true);

    const deleted = await deleteBlogAction("Socket.IO v2");
    expect(deleted).toEqual({ ok: true });
  });
});
