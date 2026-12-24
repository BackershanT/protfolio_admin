import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  createAboutFeatureInSupabase: vi.fn(),
  updateAboutFeatureInSupabase: vi.fn(),
  deleteAboutFeatureInSupabase: vi.fn(),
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

vi.mock("@/features/about/infrastructure/supabase-about-repository", () => ({
  createAboutFeatureInSupabase: mocks.createAboutFeatureInSupabase,
  updateAboutFeatureInSupabase: mocks.updateAboutFeatureInSupabase,
  deleteAboutFeatureInSupabase: mocks.deleteAboutFeatureInSupabase,
}));

import {
  createAboutFeatureAction,
  deleteAboutFeatureAction,
  updateAboutFeatureAction,
} from "@/features/about/application/about-actions";

describe("about-actions", () => {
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

  it("blocks unauthenticated About Me mutations", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await createAboutFeatureAction({
      title: "Web",
      description: "Desc",
      iconName: "code",
      sortOrder: 1,
    });

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.createAboutFeatureInSupabase).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes highlights and revalidates /about and /dashboard", async () => {
    const sample = {
      id: "uuid-1",
      title: "Fullstack Engineering",
      description: "React and Next.js",
      iconName: "code",
      sortOrder: 1,
      createdAt: "2026-12-15T00:00:00.000Z",
    };

    mocks.createAboutFeatureInSupabase.mockResolvedValue({ feature: sample });
    mocks.updateAboutFeatureInSupabase.mockResolvedValue({
      feature: { ...sample, sortOrder: 2 },
    });
    mocks.deleteAboutFeatureInSupabase.mockResolvedValue({ ok: true });

    const created = await createAboutFeatureAction({
      title: "Fullstack Engineering",
      description: "React and Next.js",
      iconName: "code",
      sortOrder: 1,
    });
    expect(created.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/about");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const updated = await updateAboutFeatureAction({
      id: "uuid-1",
      title: "Fullstack Engineering",
      description: "React and Next.js",
      iconName: "code",
      sortOrder: 2,
    });
    expect(updated.ok).toBe(true);

    const deleted = await deleteAboutFeatureAction("uuid-1");
    expect(deleted).toEqual({ ok: true });
  });
});
