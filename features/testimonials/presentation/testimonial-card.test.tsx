import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Testimonial } from "@/features/testimonials/domain/testimonial";
import { TestimonialCard } from "@/features/testimonials/presentation/testimonial-card";

const SAMPLE_TESTIMONIAL: Testimonial = {
  id: 5,
  name: "Biby Chacko",
  role: "Senior Developer",
  company: "Techmindz Pvt Ltd",
  content: "Exceptional code quality and performance optimization.",
  avatarUrl: "/login-showcase.jpg",
  rating: 5,
  isFeatured: true,
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:00.000Z",
};

afterEach(() => {
  cleanup();
});

describe("TestimonialCard", () => {
  it("renders avatar, author info, rating, featured badge, and quote", () => {
    render(
      <TestimonialCard
        testimonial={SAMPLE_TESTIMONIAL}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const avatar = screen.getByAltText("Biby Chacko");
    expect(avatar.getAttribute("src")).toBe("/login-showcase.jpg");
    expect(screen.getByText("Biby Chacko")).toBeDefined();
    expect(screen.getByText("Senior Developer · Techmindz Pvt Ltd")).toBeDefined();
    expect(screen.getByText("Featured")).toBeDefined();
    expect(screen.getByLabelText("5 out of 5 stars")).toBeDefined();
    expect(
      screen.getByText(/exceptional code quality and performance optimization/i),
    ).toBeDefined();
  });

  it("renders author initials when avatarUrl is empty", () => {
    render(
      <TestimonialCard
        testimonial={{ ...SAMPLE_TESTIMONIAL, avatarUrl: "", isFeatured: false }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("BC")).toBeDefined();
    expect(screen.queryByText("Featured")).toBeNull();
  });

  it("invokes onEdit when the blue Edit icon button is clicked", () => {
    const onEdit = vi.fn();
    render(
      <TestimonialCard
        testimonial={SAMPLE_TESTIMONIAL}
        onEdit={onEdit}
        onDelete={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_TESTIMONIAL);
  });

  it("requires confirmation before calling onDelete with testimonial id", () => {
    const onDelete = vi.fn();
    render(
      <TestimonialCard
        testimonial={SAMPLE_TESTIMONIAL}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));
    expect(onDelete).toHaveBeenCalledWith(5);
  });
});
