import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Skill } from "@/features/skills/domain/skill";
import { SkillCard } from "@/features/skills/presentation/skill-card";

const SAMPLE_SKILL: Skill = {
  id: 35,
  name: "C#",
  image: "/login-showcase.jpg",
  isActive: true,
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:00.000Z",
};

afterEach(() => {
  cleanup();
});

describe("SkillCard", () => {
  it("renders skill icon, name, and active status", () => {
    render(
      <SkillCard skill={SAMPLE_SKILL} onEdit={vi.fn()} onDelete={vi.fn()} />,
    );

    const img = screen.getByAltText("C#");
    expect(img.getAttribute("src")).toBe("/login-showcase.jpg");
    expect(screen.getByText("C#")).toBeDefined();
    expect(screen.getByText("Active")).toBeDefined();
  });

  it("renders initials fallback and Inactive badge when image is empty", () => {
    render(
      <SkillCard
        skill={{ ...SAMPLE_SKILL, name: "Next Js", image: "", isActive: false }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("NJ")).toBeDefined();
    expect(screen.getByText("Inactive")).toBeDefined();
  });

  it("invokes onEdit when Edit icon button is clicked", () => {
    const onEdit = vi.fn();
    render(
      <SkillCard skill={SAMPLE_SKILL} onEdit={onEdit} onDelete={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_SKILL);
  });

  it("requires confirmation before calling onDelete with skill id", () => {
    const onDelete = vi.fn();
    render(
      <SkillCard skill={SAMPLE_SKILL} onEdit={vi.fn()} onDelete={onDelete} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));
    expect(onDelete).toHaveBeenCalledWith(35);
  });
});
