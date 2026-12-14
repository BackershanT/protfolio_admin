import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/features/projects/domain/project";
import { ProjectCard } from "@/features/projects/presentation/project-card";

const SAMPLE_PROJECT: Project = {
  name: "Portfolio Dashboard",
  description: "Full-stack Next.js portfolio admin interface.",
  imageUrl: "/login-showcase.jpg",
  projectType: "Website",
  companyName: "self",
  technologies: ["Next.js", "TypeScript", "Supabase"],
  previewUrl: "https://example.com",
  githubUrl: "https://github.com/example/repo",
  appStoreUrl: "",
  playStoreUrl: "",
  videosUrl: "",
  readMe: "",
  screenshots: [],
  types: ["Website"],
  createdAt: "2026-12-15T00:00:00.000Z",
};

afterEach(() => {
  cleanup();
});

describe("ProjectCard", () => {
  it("renders project image, name, project type, technologies, and links", () => {
    render(
      <ProjectCard
        project={SAMPLE_PROJECT}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const img = screen.getByAltText("Portfolio Dashboard");
    expect(img.getAttribute("src")).toBe("/login-showcase.jpg");
    expect(screen.getByText("Portfolio Dashboard")).toBeDefined();
    expect(screen.getByText("Website")).toBeDefined();
    expect(screen.getByText("Next.js")).toBeDefined();
    expect(screen.getByRole("link", { name: /live preview/i })).toBeDefined();
  });

  it("renders fallback placeholder when imageUrl is empty", () => {
    render(
      <ProjectCard
        project={{ ...SAMPLE_PROJECT, imageUrl: "" }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("No preview image")).toBeDefined();
  });

  it("invokes onEdit when Edit is clicked", () => {
    const onEdit = vi.fn();
    render(
      <ProjectCard
        project={SAMPLE_PROJECT}
        onEdit={onEdit}
        onDelete={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^edit$/i }));
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_PROJECT);
  });

  it("requires confirmation before calling onDelete with project name", () => {
    const onDelete = vi.fn();
    render(
      <ProjectCard
        project={SAMPLE_PROJECT}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));
    expect(onDelete).toHaveBeenCalledWith("Portfolio Dashboard");
  });
});
