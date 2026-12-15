import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  createTestimonialInSupabase: vi.fn(),
  updateTestimonialInSupabase: vi.fn(),
  deleteTestimonialInSupabase: vi.fn(),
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
  "@/features/testimonials/infrastructure/supabase-testimonial-repository",
  () => ({
    createTestimonialInSupabase: mocks.createTestimonialInSupabase,
    updateTestimonialInSupabase: mocks.updateTestimonialInSupabase,
    deleteTestimonialInSupabase: mocks.deleteTestimonialInSupabase,
  }),
);

import {
  createTestimonialAction,
  deleteTestimonialAction,
  updateTestimonialAction,
} from "@/features/testimonials/application/testimonial-actions";

describe("testimonial-actions", () => {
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

  it("blocks unauthenticated testimonial mutations", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await createTestimonialAction({
      name: "Yasin",
      role: "CEO",
      company: "Yachii",
      content: "Great work!",
      avatarUrl: "",
      rating: 5,
      isFeatured: true,
    });

    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.createTestimonialInSupabase).not.toHaveBeenCalled();
  });

  it("rejects empty quote and unsafe avatar URL on the server", async () => {
    const missingQuote = await createTestimonialAction({
      name: "Yasin",
      role: "CEO",
      company: "Yachii",
      content: "   ",
      avatarUrl: "",
      rating: 5,
      isFeatured: false,
    });
    expect(missingQuote).toEqual({
      ok: false,
      error: "Testimonial quote is required.",
    });

    const badUrl = await createTestimonialAction({
      name: "Yasin",
      role: "CEO",
      company: "Yachii",
      content: "Great developer",
      avatarUrl: "javascript:alert(1)",
      rating: 5,
      isFeatured: false,
    });
    expect(badUrl).toEqual({
      ok: false,
      error: "Avatar URL must start with https://, http://, or /.",
    });
    expect(mocks.createTestimonialInSupabase).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes testimonials and revalidates routes", async () => {
    const sample = {
      id: 7,
      name: "Yasin",
      role: "CEO",
      company: "Yachii Pte.Ltd",
      content: "Excellent engineering quality.",
      avatarUrl: "https://example.com/avatar.jpg",
      rating: 5,
      isFeatured: true,
      createdAt: "2026-12-15T00:00:00.000Z",
      updatedAt: "2026-12-15T00:00:00.000Z",
    };

    mocks.createTestimonialInSupabase.mockResolvedValue({ testimonial: sample });
    mocks.updateTestimonialInSupabase.mockResolvedValue({
      testimonial: { ...sample, rating: 4 },
    });
    mocks.deleteTestimonialInSupabase.mockResolvedValue({ ok: true });

    const created = await createTestimonialAction({
      name: "  Yasin ",
      role: "CEO",
      company: "Yachii Pte.Ltd",
      content: "Excellent engineering quality.",
      avatarUrl: "https://example.com/avatar.jpg",
      rating: 5,
      isFeatured: true,
    });
    expect(created.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/testimonials");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const updated = await updateTestimonialAction({
      id: 7,
      name: "Yasin",
      role: "CEO",
      company: "Yachii Pte.Ltd",
      content: "Excellent engineering quality.",
      avatarUrl: "https://example.com/avatar.jpg",
      rating: 4,
      isFeatured: true,
    });
    expect(updated.ok).toBe(true);

    const deleted = await deleteTestimonialAction(7);
    expect(deleted).toEqual({ ok: true });
  });
});
