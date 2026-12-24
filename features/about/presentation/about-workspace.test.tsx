import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AboutFeature } from "@/features/about/domain/about";

const actionMocks = vi.hoisted(() => ({
  createAboutFeatureAction: vi.fn(),
  updateAboutFeatureAction: vi.fn(),
  deleteAboutFeatureAction: vi.fn(),
}));

vi.mock("@/features/about/application/about-actions", () => ({
  createAboutFeatureAction: actionMocks.createAboutFeatureAction,
  updateAboutFeatureAction: actionMocks.updateAboutFeatureAction,
  deleteAboutFeatureAction: actionMocks.deleteAboutFeatureAction,
}));

import { AboutWorkspace } from "@/features/about/presentation/about-workspace";

const INITIAL_FEATURES: AboutFeature[] = [
  {
    id: "a-1",
    title: "Mobile & Cross-Platform Apps",
    description: "Flutter & Dart apps.",
    iconName: "phone_android",
    sortOrder: 1,
    createdAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: "a-2",
    title: "UI/UX & Product Design",
    description: "Responsive interfaces.",
    iconName: "palette",
    sortOrder: 2,
    createdAt: "2026-12-15T00:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AboutWorkspace", () => {
  it("filters highlights by search query", () => {
    render(<AboutWorkspace initialFeatures={INITIAL_FEATURES} />);

    fireEvent.change(screen.getByLabelText("Search highlights"), {
      target: { value: "palette" },
    });

    expect(screen.queryByText("Mobile & Cross-Platform Apps")).toBeNull();
    expect(screen.getByText("UI/UX & Product Design")).toBeDefined();
  });

  it("creates, updates, and deletes an About Me highlight", async () => {
    actionMocks.createAboutFeatureAction.mockResolvedValue({
      ok: true,
      feature: {
        id: "a-3",
        title: "Cloud Architecture",
        description: "Supabase & Postgres",
        iconName: "code",
        sortOrder: 3,
        createdAt: "2026-12-15T01:00:00.000Z",
      },
    });
    actionMocks.updateAboutFeatureAction.mockResolvedValue({
      ok: true,
      feature: {
        ...INITIAL_FEATURES[0],
        title: "Mobile Engineering",
      },
    });
    actionMocks.deleteAboutFeatureAction.mockResolvedValue({ ok: true });

    render(<AboutWorkspace initialFeatures={[INITIAL_FEATURES[0]]} />);

    // Add
    fireEvent.click(screen.getByRole("button", { name: /add highlight/i }));
    fireEvent.change(screen.getByLabelText(/^title/i), {
      target: { value: "Cloud Architecture" },
    });
    fireEvent.change(screen.getByLabelText(/^description/i), {
      target: { value: "Supabase & Postgres" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create highlight/i }));
    expect(await screen.findByText("Cloud Architecture")).toBeDefined();

    // Edit
    fireEvent.click(screen.getAllByRole("button", { name: /^edit$/i })[0]);
    fireEvent.change(screen.getByLabelText(/^title/i), {
      target: { value: "Mobile Engineering" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update highlight/i }));
    expect(await screen.findByText("Mobile Engineering")).toBeDefined();

    // Delete
    fireEvent.click(screen.getAllByRole("button", { name: /^delete$/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));
    await waitFor(() => {
      expect(actionMocks.deleteAboutFeatureAction).toHaveBeenCalledTimes(1);
    });
  });
});
