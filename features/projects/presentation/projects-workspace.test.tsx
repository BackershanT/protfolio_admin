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
    name: "AI Portfolio",
    description: "Interactive portfolio showcase",
    imageUrl: "/login-showcase.jpg",
    projectType: "Website",
    companyName: "self",
    technologies: ["Next.js", "Tailwind"],
    previewUrl: "",
    githubUrl: "",
    appStoreUrl: "",
    playStoreUrl: "",
    videosUrl: "",
    readMe: "",
    screenshots: [],
    types: ["Website"],
    createdAt: "2026-12-15T00:00:00.000Z",
  },
  {
    name: "CLI Toolkit",
    description: "Developer workflow utilities",
    imageUrl: "",
    projectType: "CLI",
    companyName: "self",
    technologies: ["TypeScript"],
    previewUrl: "",
    githubUrl: "",
    appStoreUrl: "",
    playStoreUrl: "",
    videosUrl: "",
    readMe: "",
    screenshots: [],
    types: ["CLI"],
    createdAt: "2026-12-14T00:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ProjectsWorkspace", () => {
  it("filters projects by search query and project type", () => {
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
    fireEvent.change(screen.getByLabelText("Filter by type"), {
      target: { value: "Website" },
    });

    expect(screen.getByText("AI Portfolio")).toBeDefined();
    expect(screen.queryByText("CLI Toolkit")).toBeNull();
  });

  it("creates a new project from the Add Project modal", async () => {
    actionMocks.createProjectAction.mockResolvedValue({
      ok: true,
      project: {
        ...INITIAL_PROJECTS[0],
        name: "Design System",
        description: "Reusable UI library",
        imageUrl: "/cover.jpg",
        technologies: ["React"],
      },
    });

    render(<ProjectsWorkspace initialProjects={[]} />);

    fireEvent.click(screen.getAllByRole("button", { name: /add project/i })[0]);

    fireEvent.change(screen.getByLabelText(/project name/i), {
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
        name: "AI Portfolio v2",
      },
    });

    render(<ProjectsWorkspace initialProjects={[INITIAL_PROJECTS[0]]} />);

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));

    const nameInput = screen.getByLabelText(/project name/i);
    fireEvent.change(nameInput, { target: { value: "AI Portfolio v2" } });
    fireEvent.click(screen.getByRole("button", { name: /update project/i }));

    await waitFor(() => {
      expect(actionMocks.updateProjectAction).toHaveBeenCalledWith(
        expect.objectContaining({
          originalName: "AI Portfolio",
          name: "AI Portfolio v2",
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
      expect(actionMocks.deleteProjectAction).toHaveBeenCalledWith("AI Portfolio");
    });
    expect(screen.queryByText("AI Portfolio")).toBeNull();
  });
});
