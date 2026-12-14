import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Card, StatCard } from "@/shared/components/ui/card";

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

describe("Card and StatCard", () => {
  it("renders base Card content", () => {
    render(<Card>Custom Card Body</Card>);
    expect(screen.getByText("Custom Card Body")).toBeDefined();
  });

  it("renders title, numeric count, description, and link href", () => {
    render(
      <StatCard
        title="Projects"
        count={12}
        description="Published and draft portfolio projects"
        href="/projects"
      />,
    );

    const link = screen.getByRole("link", { name: /projects/i });
    expect(link.getAttribute("href")).toBe("/projects");
    expect(screen.getByText("12")).toBeDefined();
    expect(
      screen.getByText("Published and draft portfolio projects"),
    ).toBeDefined();
  });

  it("does NOT render unread badge when badgeCount is 0 or omitted", () => {
    const { rerender } = render(
      <StatCard title="Messages" count={5} badgeCount={0} />,
    );
    expect(screen.queryByText(/unread/i)).toBeNull();

    rerender(<StatCard title="Messages" count={5} />);
    expect(screen.queryByText(/unread/i)).toBeNull();
  });

  it("renders unread badge when badgeCount is greater than 0", () => {
    render(<StatCard title="Messages" count={8} badgeCount={3} />);

    const badge = screen.getByLabelText("3 unread");
    expect(badge).toBeDefined();
    expect(badge.textContent).toContain("3 unread");
  });
});
