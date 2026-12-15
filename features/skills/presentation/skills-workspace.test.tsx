import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Skill } from "@/features/skills/domain/skill";

const actionMocks = vi.hoisted(() => ({
  createSkillAction: vi.fn(),
  updateSkillAction: vi.fn(),
  deleteSkillAction: vi.fn(),
}));

vi.mock("@/features/skills/application/skill-actions", () => ({
  createSkillAction: actionMocks.createSkillAction,
  updateSkillAction: actionMocks.updateSkillAction,
  deleteSkillAction: actionMocks.deleteSkillAction,
}));

import { SkillsWorkspace } from "@/features/skills/presentation/skills-workspace";

const INITIAL_SKILLS: Skill[] = [
  {
    id: 35,
    name: "C#",
    image: "/login-showcase.jpg",
    isActive: true,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: 32,
    name: "Dart",
    image: "",
    isActive: false,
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

describe("SkillsWorkspace", () => {
  it("filters skills by search query and active status", () => {
    render(<SkillsWorkspace initialSkills={INITIAL_SKILLS} />);

    expect(screen.getByText("C#")).toBeDefined();
    expect(screen.getByText("Dart")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search skills"), {
      target: { value: "Dart" },
    });

    expect(screen.queryByText("C#")).toBeNull();
    expect(screen.getByText("Dart")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search skills"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText("Filter by status"), {
      target: { value: "active" },
    });

    expect(screen.getByText("C#")).toBeDefined();
    expect(screen.queryByText("Dart")).toBeNull();
  });

  it("creates a new skill from the Add Skill modal", async () => {
    actionMocks.createSkillAction.mockResolvedValue({
      ok: true,
      skill: {
        id: 36,
        name: "Next.js",
        image: "/next.svg",
        isActive: true,
        createdAt: "2026-12-15T01:00:00.000Z",
        updatedAt: "2026-12-15T01:00:00.000Z",
      },
    });

    render(<SkillsWorkspace initialSkills={[]} />);

    fireEvent.click(screen.getAllByRole("button", { name: /add skill/i })[0]);

    fireEvent.change(screen.getByLabelText(/skill name/i), {
      target: { value: "Next.js" },
    });
    fireEvent.change(screen.getByLabelText(/icon url/i), {
      target: { value: "/next.svg" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create skill/i }));

    await waitFor(() => {
      expect(actionMocks.createSkillAction).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText("Next.js")).toBeDefined();
  });

  it("edits and updates an existing skill", async () => {
    actionMocks.updateSkillAction.mockResolvedValue({
      ok: true,
      skill: {
        ...INITIAL_SKILLS[0],
        name: "C# / .NET",
      },
    });

    render(<SkillsWorkspace initialSkills={[INITIAL_SKILLS[0]]} />);

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));
    fireEvent.change(screen.getByLabelText(/skill name/i), {
      target: { value: "C# / .NET" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update skill/i }));

    await waitFor(() => {
      expect(actionMocks.updateSkillAction).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 35,
          name: "C# / .NET",
        }),
      );
    });
    expect(await screen.findByText("C# / .NET")).toBeDefined();
  });

  it("deletes a skill after confirmation", async () => {
    actionMocks.deleteSkillAction.mockResolvedValue({ ok: true });

    render(<SkillsWorkspace initialSkills={[INITIAL_SKILLS[0]]} />);

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));

    await waitFor(() => {
      expect(actionMocks.deleteSkillAction).toHaveBeenCalledWith(35);
    });
    expect(screen.queryByText("C#")).toBeNull();
  });
});
