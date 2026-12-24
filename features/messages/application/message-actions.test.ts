import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  toggleMessageReadInSupabase: vi.fn(),
  deleteMessageInSupabase: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: mocks.cookies,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mocks.getUser,
    },
  }),
}));

vi.mock(
  "@/features/messages/infrastructure/supabase-message-repository",
  () => ({
    toggleMessageReadInSupabase: mocks.toggleMessageReadInSupabase,
    deleteMessageInSupabase: mocks.deleteMessageInSupabase,
  }),
);

import {
  deleteMessageAction,
  toggleMessageReadAction,
} from "@/features/messages/application/message-actions";

describe("message-actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookies.mockResolvedValue({
      getAll: () => [],
      set: vi.fn(),
    });
    mocks.getUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "admin@portfolio.dev" } },
    });
  });

  it("blocks unauthenticated message mutations", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });

    const result = await toggleMessageReadAction("msg-1", true);
    expect(result).toEqual({ ok: false, error: "Authentication required." });
    expect(mocks.toggleMessageReadInSupabase).not.toHaveBeenCalled();
  });

  it("toggles read status and deletes messages while revalidating /messages and /dashboard", async () => {
    mocks.toggleMessageReadInSupabase.mockResolvedValue({
      message: {
        id: "msg-1",
        name: "Alex",
        email: "alex@example.com",
        message: "Hello!",
        isRead: true,
        createdAt: "2026-12-15T00:00:00.000Z",
      },
    });
    mocks.deleteMessageInSupabase.mockResolvedValue({ ok: true });

    const toggled = await toggleMessageReadAction("msg-1", true);
    expect(toggled.ok).toBe(true);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/messages");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");

    const deleted = await deleteMessageAction("msg-1");
    expect(deleted).toEqual({ ok: true });
  });
});
