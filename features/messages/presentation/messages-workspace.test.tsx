import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContactMessage } from "@/features/messages/domain/message";

const actionMocks = vi.hoisted(() => ({
  toggleMessageReadAction: vi.fn(),
  deleteMessageAction: vi.fn(),
}));

vi.mock("@/features/messages/application/message-actions", () => ({
  toggleMessageReadAction: actionMocks.toggleMessageReadAction,
  deleteMessageAction: actionMocks.deleteMessageAction,
}));

import { MessagesWorkspace } from "@/features/messages/presentation/messages-workspace";

const INITIAL_MESSAGES: ContactMessage[] = [
  {
    id: "m-1",
    name: "Sarah Connor",
    email: "sarah@example.com",
    message: "Interested in collaborating on a mobile app.",
    isRead: false,
    createdAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: "m-2",
    name: "John Doe",
    email: "john@example.com",
    message: "Following up on web architecture consulting.",
    isRead: true,
    createdAt: "2026-12-14T00:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("MessagesWorkspace", () => {
  it("filters messages by search and unread status and shows unread badge", () => {
    render(<MessagesWorkspace initialMessages={INITIAL_MESSAGES} />);

    expect(screen.getByText("1 unread")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Filter by read status"), {
      target: { value: "unread" },
    });

    expect(screen.getByText("Sarah Connor")).toBeDefined();
    expect(screen.queryByText("John Doe")).toBeNull();
  });

  it("marks unread message as read and deletes a message", async () => {
    actionMocks.toggleMessageReadAction.mockResolvedValue({
      ok: true,
      message: { ...INITIAL_MESSAGES[0], isRead: true },
    });
    actionMocks.deleteMessageAction.mockResolvedValue({ ok: true });

    render(<MessagesWorkspace initialMessages={[INITIAL_MESSAGES[0]]} />);

    fireEvent.click(screen.getByRole("button", { name: /mark as read/i }));
    await waitFor(() => {
      expect(actionMocks.toggleMessageReadAction).toHaveBeenCalledWith(
        "m-1",
        true,
      );
    });
    expect(screen.queryByText(/1 unread/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));
    fireEvent.click(screen.getByRole("button", { name: /confirm delete/i }));
    await waitFor(() => {
      expect(actionMocks.deleteMessageAction).toHaveBeenCalledWith("m-1");
    });
    expect(screen.queryByText("Sarah Connor")).toBeNull();
  });
});
