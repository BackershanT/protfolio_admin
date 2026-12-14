import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  createProjectInSupabase: vi.fn(),
  updateProjectInSupabase: vi.fn(),
  deleteProjectInSupabase: vi.fn(),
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

vi.mock(
  "@/features/projects/infrastructure/supabase-project-repository",
  () => ({
    createProjectInSupabase: mocks.createProjectInSupabase,
    updateProjectInSupabase: mocks.updateProjectInSupabase,
    deleteProjectInSupabase: mocks.deleteProjectInSupabase,
  }),
);

import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
} from "@/features/projects/application/project-actions";

describe("project-actions", () => {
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

  it("blocks unauthenticated project mutations", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await createProjectAction({
      title: "Test",
      description: "",
      imageUrl: "",
      status: "draft",
      tags: [],
    });

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.createProjectInSupabase).not.toHaveBeenCalled();
  });

  it("rejects unsafe javascript: image URLs on the server", async () => {
    const result = await createProjectAction({
      title: "Test",
      description: "",
      imageUrl: "javascript:alert(1)",
      status: "draft",
      tags: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "Image URL must start with https://, http://, or /.",
    });
    expect(mocks.createProjectInSupabase).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes projects and revalidates routes", async () => {
    const sampleProject = {
      id: "p-1",
      title: "New Project",
      description: "Desc",
      imageUrl: "https://example.com/img.png",
      status: "published" as const,
      tags: ["Next.js"],
      liveUrl: "",
      repoUrl: "",
      createdAt: "2026-12-15T00:00:00.000Z",
      updatedAt: "2026-12-15T00:00:00.000Z",
    };

    mocks.createProjectInSupabase.mockResolvedValue({ project: sampleProject });
    mocks.updateProjectInSupabase.mockResolvedValue({
      project: { ...sampleProject, title: "Updated" },
    });
    mocks.deleteProjectInSupabase.mockResolvedValue({ ok: true });

    const created = await createProjectAction({
      title: "  New Project  ",
      description: "Desc",
      imageUrl: "https://example.com/img.png",
      status: "published",
      tags: ["Next.js", "Next.js"],
    });
    expect(created.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/projects");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const updated = await updateProjectAction({
      id: "p-1",
      title: "Updated",
      description: "Desc",
      imageUrl: "https://example.com/img.png",
      status: "published",
      tags: ["Next.js"],
    });
    expect(updated.ok).toBe(true);

    const deleted = await deleteProjectAction("p-1");
    expect(deleted).toEqual({ ok: true });
  });
});
