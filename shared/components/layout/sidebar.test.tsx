import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Sidebar, SIDEBAR_NAV_ITEMS } from "@/shared/components/layout/sidebar";

const mocks = vi.hoisted(() => ({
  pathname: "/dashboard",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  mocks.pathname = "/dashboard";
});

describe("Sidebar", () => {
  it("renders all 7 requested navigation items and the sign out button", () => {
    render(<Sidebar signOutAction={vi.fn()} userFooter={<span>admin@portfolio.dev</span>} />);

    const expectedLabels = [
      "Dashboard",
      "Projects",
      "Testimonials",
      "Skills",
      "Blog",
      "Messages",
      "About Me",
    ];

    expect(SIDEBAR_NAV_ITEMS).toHaveLength(7);
    for (const label of expectedLabels) {
      expect(screen.getAllByRole("link", { name: label }).length).toBeGreaterThan(0);
    }

    expect(screen.getAllByRole("button", { name: /sign out/i }).length).toBeGreaterThan(0);
    expect(screen.getByText("admin@portfolio.dev")).toBeDefined();
  });

  it("marks the active route with aria-current='page'", () => {
    mocks.pathname = "/projects";
    render(<Sidebar signOutAction={vi.fn()} />);

    const projectLinks = screen.getAllByRole("link", { name: "Projects" });
    for (const link of projectLinks) {
      expect(link.getAttribute("aria-current")).toBe("page");
    }

    const dashboardLinks = screen.getAllByRole("link", { name: "Dashboard" });
    for (const link of dashboardLinks) {
      expect(link.getAttribute("aria-current")).toBeNull();
    }
  });

  it("opens and closes the mobile navigation drawer via menu button, close button, and Escape", () => {
    render(<Sidebar signOutAction={vi.fn()} />);

    const openButton = screen.getByRole("button", {
      name: /open navigation menu/i,
    });
    expect(openButton.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog", { name: /navigation drawer/i })).toBeNull();

    fireEvent.click(openButton);
    expect(openButton.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("dialog", { name: /navigation drawer/i })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /close navigation menu/i }));
    expect(screen.queryByRole("dialog", { name: /navigation drawer/i })).toBeNull();

    fireEvent.click(openButton);
    expect(screen.getByRole("dialog", { name: /navigation drawer/i })).toBeDefined();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: /navigation drawer/i })).toBeNull();
  });

  it("toggles desktop sidebar collapse state", () => {
    render(<Sidebar signOutAction={vi.fn()} />);

    const collapseButton = screen.getByRole("button", {
      name: /collapse sidebar/i,
    });
    expect(collapseButton.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(collapseButton);

    const expandButton = screen.getByRole("button", {
      name: /expand sidebar$/i,
    });
    expect(expandButton.getAttribute("aria-expanded")).toBe("false");
  });
});
