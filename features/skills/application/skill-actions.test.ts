import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  createSkillInSupabase: vi.fn(),
  updateSkillInSupabase: vi.fn(),
  deleteSkillInSupabase: vi.fn(),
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

vi.mock("@/features/skills/infrastructure/supabase-skill-repository", () => ({
  createSkillInSupabase: mocks.createSkillInSupabase,
  updateSkillInSupabase: mocks.updateSkillInSupabase,
  deleteSkillInSupabase: mocks.deleteSkillInSupabase,
}));

import {
  createSkillAction,
  deleteSkillAction,
  updateSkillAction,
} from "@/features/skills/application/skill-actions";

describe("skill-actions", () => {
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

  it("blocks unauthenticated skill mutations", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await createSkillAction({
      name: "TypeScript",
      image: "",
      isActive: true,
    });

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.createSkillInSupabase).not.toHaveBeenCalled();
  });

  it("rejects empty name and unsafe icon URL on the server", async () => {
    const emptyName = await createSkillAction({
      name: "   ",
      image: "",
      isActive: true,
    });
    expect(emptyName).toEqual({ ok: false, error: "Skill name is required." });

    const badUrl = await createSkillAction({
      name: "TypeScript",
      image: "javascript:alert(1)",
      isActive: true,
    });
    expect(badUrl).toEqual({
      ok: false,
      error: "Icon URL must start with https://, http://, or /.",
    });
    expect(mocks.createSkillInSupabase).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes skills and revalidates routes", async () => {
    const sample = {
      id: 36,
      name: "TypeScript",
      image: "https://example.com/ts.svg",
      isActive: true,
      createdAt: "2026-12-15T00:00:00.000Z",
      updatedAt: "2026-12-15T00:00:00.000Z",
    };

    mocks.createSkillInSupabase.mockResolvedValue({ skill: sample });
    mocks.updateSkillInSupabase.mockResolvedValue({
      skill: { ...sample, isActive: false },
    });
    mocks.deleteSkillInSupabase.mockResolvedValue({ ok: true });

    const created = await createSkillAction({
      name: "  TypeScript ",
      image: "https://example.com/ts.svg",
      isActive: true,
    });
    expect(created.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/skills");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const updated = await updateSkillAction({
      id: 36,
      name: "TypeScript",
      image: "https://example.com/ts.svg",
      isActive: false,
    });
    expect(updated.ok).toBe(true);

    const deleted = await deleteSkillAction(36);
    expect(deleted).toEqual({ ok: true });
  });
});
