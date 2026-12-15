import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Testimonial } from "@/features/testimonials/domain/testimonial";

const actionMocks = vi.hoisted(() => ({
  createTestimonialAction: vi.fn(),
  updateTestimonialAction: vi.fn(),
  deleteTestimonialAction: vi.fn(),
}));

vi.mock("@/features/testimonials/application/testimonial-actions", () => ({
  createTestimonialAction: actionMocks.createTestimonialAction,
  updateTestimonialAction: actionMocks.updateTestimonialAction,
  deleteTestimonialAction: actionMocks.deleteTestimonialAction,
}));

import { TestimonialsWorkspace } from "@/features/testimonials/presentation/testimonials-workspace";

const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 5,
    name: "Biby Chacko",
    role: "Senior Developer",
    company: "Techmindz Pvt Ltd",
    content: "Exceptional code quality.",
    avatarUrl: "/login-showcase.jpg",
    rating: 5,
    isFeatured: true,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: 6,
    name: "Yasin",
    role: "CEO",
    company: "Yachii Pte.Ltd",
    content: "Professional and reliable.",
    avatarUrl: "",
    rating: 5,
    isFeatured: false,
    createdAt: "2026-12-14T00:00:00.000Z",
    updatedAt: "2026-12-14T00:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("TestimonialsWorkspace", () => {
  it("filters testimonials by search query and featured status", () => {
    render(<TestimonialsWorkspace initialTestimonials={INITIAL_TESTIMONIALS} />);

    expect(screen.getByText("Biby Chacko")).toBeDefined();
    expect(screen.getByText("Yasin")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search testimonials"), {
      target: { value: "Yachii" },
    });

    expect(screen.queryByText("Biby Chacko")).toBeNull();
    expect(screen.getByText("Yasin")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search testimonials"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText("Filter by visibility"), {
      target: { value: "featured" },
    });

    expect(screen.getByText("Biby Chacko")).toBeDefined();
    expect(screen.queryByText("Yasin")).toBeNull();
  });

  it("creates a new testimonial from the Add Testimonial modal", async () => {
    actionMocks.createTestimonialAction.mockResolvedValue({
      ok: true,
      testimonial: {
        id: 8,
        name: "Dipesh E P",
        role: "Product Manager",
        company: "Clan LEO",
        content: "Delivered ahead of schedule.",
        avatarUrl: "",
        rating: 5,
        isFeatured: true,
        createdAt: "2026-12-15T01:00:00.000Z",
        updatedAt: "2026-12-15T01:00:00.000Z",
      },
    });

    render(<TestimonialsWorkspace initialTestimonials={[]} />);

    fireEvent.click(
      screen.getAllByRole("button", { name: /add testimonial/i })[0],
    );

    fireEvent.change(screen.getByLabelText(/author name/i), {
      target: { value: "Dipesh E P" },
    });
    fireEvent.change(screen.getByLabelText(/quote/i), {
      target: { value: "Delivered ahead of schedule." },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /create testimonial/i }),
    );

    await waitFor(() => {
      expect(actionMocks.createTestimonialAction).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText("Dipesh E P")).toBeDefined();
  });

  it("edits and updates an existing testimonial", async () => {
    actionMocks.updateTestimonialAction.mockResolvedValue({
      ok: true,
      testimonial: {
        ...INITIAL_TESTIMONIALS[0],
        role: "Lead Architect",
      },
    });

    render(
      <TestimonialsWorkspace initialTestimonials={[INITIAL_TESTIMONIALS[0]]} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));
    fireEvent.change(screen.getByLabelText(/role/i), {
      target: { value: "Lead Architect" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /update testimonial/i }),
    );

    await waitFor(() => {
      expect(actionMocks.updateTestimonialAction).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 5,
          role: "Lead Architect",
        }),
      );
    });
    expect(await screen.findByText("Lead Architect · Techmindz Pvt Ltd")).toBeDefined();
  });

  it("deletes a testimonial after confirmation", async () => {
    actionMocks.deleteTestimonialAction.mockResolvedValue({ ok: true });

    render(
      <TestimonialsWorkspace initialTestimonials={[INITIAL_TESTIMONIALS[0]]} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));

    await waitFor(() => {
      expect(actionMocks.deleteTestimonialAction).toHaveBeenCalledWith(5);
    });
    expect(screen.queryByText("Biby Chacko")).toBeNull();
  });
});
