import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/features/projects/domain/project";

const actionMocks = vi.hoisted(() => ({
  createProjectAction: vi.fn(),
  updateProjectAction: vi.fn(),
  deleteProjectAction: vi.fn(),
}));

vi.mock("@/features/projects/application/project-actions", () => ({
  createProjectAction: actionMocks.createProjectAction,
  updateProjectAction: actionMocks.updateProjectAction,
  deleteProjectAction: actionMocks.deleteProjectAction,
}));

import { ProjectsWorkspace } from "@/features/projects/presentation/projects-workspace";

const INITIAL_PROJECTS: Project[] = [
  {
    id: "1",
    title: "AI Portfolio",
    description: "Interactive portfolio showcase",
    imageUrl: "/login-showcase.jpg",
    status: "published",
    tags: ["Next.js", "Tailwind"],
    liveUrl: "",
    repoUrl: "",
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: "2",
    title: "CLI Toolkit",
    description: "Developer workflow utilities",
    imageUrl: "",
    status: "draft",
    tags: ["TypeScript"],
    liveUrl: "",
    repoUrl: "",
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

describe("ProjectsWorkspace", () => {
  it("filters projects by search query and status", () => {
    render(<ProjectsWorkspace initialProjects={INITIAL_PROJECTS} />);

    expect(screen.getByText("AI Portfolio")).toBeDefined();
    expect(screen.getByText("CLI Toolkit")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search projects"), {
      target: { value: "CLI" },
    });

    expect(screen.queryByText("AI Portfolio")).toBeNull();
    expect(screen.getByText("CLI Toolkit")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Search projects"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText("Filter by status"), {
      target: { value: "published" },
    });

    expect(screen.getByText("AI Portfolio")).toBeDefined();
    expect(screen.queryByText("CLI Toolkit")).toBeNull();
  });

  it("creates a new project from the Add Project modal", async () => {
    actionMocks.createProjectAction.mockResolvedValue({
      ok: true,
      project: {
        id: "3",
        title: "Design System",
        description: "Reusable UI library",
        imageUrl: "/cover.jpg",
        status: "published",
        tags: ["React"],
        liveUrl: "",
        repoUrl: "",
        createdAt: "2026-12-15T01:00:00.000Z",
        updatedAt: "2026-12-15T01:00:00.000Z",
      },
    });

    render(<ProjectsWorkspace initialProjects={[]} />);

    fireEvent.click(screen.getAllByRole("button", { name: /add project/i })[0]);

    fireEvent.change(screen.getByLabelText(/project title/i), {
      target: { value: "Design System" },
    });
    fireEvent.change(screen.getByLabelText(/image url/i), {
      target: { value: "/cover.jpg" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create project/i }));

    await waitFor(() => {
      expect(actionMocks.createProjectAction).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText("Design System")).toBeDefined();
  });

  it("edits and updates an existing project card", async () => {
    actionMocks.updateProjectAction.mockResolvedValue({
      ok: true,
      project: {
        ...INITIAL_PROJECTS[0],
        title: "AI Portfolio v2",
      },
    });

    render(<ProjectsWorkspace initialProjects={[INITIAL_PROJECTS[0]]} />);

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));

    const titleInput = screen.getByLabelText(/project title/i);
    fireEvent.change(titleInput, { target: { value: "AI Portfolio v2" } });
    fireEvent.click(screen.getByRole("button", { name: /update project/i }));

    await waitFor(() => {
      expect(actionMocks.updateProjectAction).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "1",
          title: "AI Portfolio v2",
        }),
      );
    });
    expect(await screen.findByText("AI Portfolio v2")).toBeDefined();
  });

  it("deletes a project after confirmation", async () => {
    actionMocks.deleteProjectAction.mockResolvedValue({ ok: true });

    render(<ProjectsWorkspace initialProjects={[INITIAL_PROJECTS[0]]} />);

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));

    await waitFor(() => {
      expect(actionMocks.deleteProjectAction).toHaveBeenCalledWith("1");
    });
    expect(screen.queryByText("AI Portfolio")).toBeNull();
  });
});
