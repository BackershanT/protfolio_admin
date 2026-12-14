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
      name: "Test",
      description: "",
      imageUrl: "",
      projectType: "Website",
      technologies: [],
    });

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.createProjectInSupabase).not.toHaveBeenCalled();
  });

  it("rejects unsafe javascript: image URLs on the server", async () => {
    const result = await createProjectAction({
      name: "Test",
      description: "",
      imageUrl: "javascript:alert(1)",
      projectType: "Website",
      technologies: [],
    });

    expect(result).toEqual({
      ok: false,
      error: "Image URL must start with https://, http://, or /.",
    });
    expect(mocks.createProjectInSupabase).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes projects and revalidates routes", async () => {
    const sampleProject = {
      name: "New Project",
      description: "Desc",
      imageUrl: "https://example.com/img.png",
      projectType: "Website",
      companyName: "self",
      technologies: ["Next.js"],
      previewUrl: "",
      githubUrl: "",
      appStoreUrl: "",
      playStoreUrl: "",
      videosUrl: "",
      readMe: "",
      screenshots: [],
      types: ["Website"],
      createdAt: "2026-12-15T00:00:00.000Z",
    };

    mocks.createProjectInSupabase.mockResolvedValue({ project: sampleProject });
    mocks.updateProjectInSupabase.mockResolvedValue({
      project: { ...sampleProject, name: "Updated Project" },
    });
    mocks.deleteProjectInSupabase.mockResolvedValue({ ok: true });

    const created = await createProjectAction({
      name: "  New Project  ",
      description: "Desc",
      imageUrl: "https://example.com/img.png",
      projectType: "Website",
      technologies: ["Next.js", "Next.js"],
    });
    expect(created.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/projects");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const updated = await updateProjectAction({
      originalName: "New Project",
      name: "Updated Project",
      description: "Desc",
      imageUrl: "https://example.com/img.png",
      projectType: "Website",
      technologies: ["Next.js"],
    });
    expect(updated.ok).toBe(true);

    const deleted = await deleteProjectAction("Updated Project");
    expect(deleted).toEqual({ ok: true });
  });
});
