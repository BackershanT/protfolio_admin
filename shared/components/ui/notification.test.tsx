import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Notification } from "@/shared/components/ui/notification";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Notification", () => {
  it("renders title and description with accessible status semantics", () => {
    render(
      <Notification
        variant="success"
        title="Logged in as admin"
        description="Signed in as admin@portfolio.dev"
      />,
    );

    const status = screen.getByRole("status");
    expect(status).toBeDefined();
    expect(screen.getByText("Logged in as admin")).toBeDefined();
    expect(screen.getByText("Signed in as admin@portfolio.dev")).toBeDefined();
  });

  it("dismisses when the close button is clicked", () => {
    const onDismiss = vi.fn();
    render(
      <Notification
        variant="success"
        title="Logged in as admin"
        onDismiss={onDismiss}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /dismiss notification/i }));

    expect(screen.queryByText("Logged in as admin")).toBeNull();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("auto-dismisses after durationMs elapses", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();

    render(
      <Notification
        variant="success"
        title="Logged in as admin"
        durationMs={3000}
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByText("Logged in as admin")).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByText("Logged in as admin")).toBeNull();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("removes clearQueryParam from the browser URL on mount", () => {
    window.history.replaceState(null, "", "/dashboard?login=success&tab=overview");

    render(
      <Notification
        variant="success"
        title="Logged in as admin"
        clearQueryParam="login"
      />,
    );

    expect(window.location.search).toBe("?tab=overview");
  });
});
