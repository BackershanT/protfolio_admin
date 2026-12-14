import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  cookies: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("next/headers", () => ({
  cookies: mocks.cookies,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/utils/supabase/server", () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mocks.signInWithPassword,
      signOut: mocks.signOut,
    },
  }),
}));

import {
  signInWithPasswordAction,
  signOutAction,
} from "@/features/auth/application/auth-actions";

describe("auth-actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookies.mockResolvedValue({
      getAll: () => [],
      set: vi.fn(),
    });
  });

  it("rejects invalid email before calling Supabase", async () => {
    const result = await signInWithPasswordAction({
      email: "bad-email",
      password: "Password123!",
    });

    expect(result).toEqual({
      ok: false,
      error: "Enter a valid email address.",
    });
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it("rejects short password before calling Supabase", async () => {
    const result = await signInWithPasswordAction({
      email: "admin@portfolio.dev",
      password: "short",
    });

    expect(result).toEqual({
      ok: false,
      error: "Password must be at least 8 characters.",
    });
    expect(mocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it("returns generic error when Supabase rejects credentials", async () => {
    mocks.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials" },
    });

    const result = await signInWithPasswordAction({
      email: "  admin@portfolio.dev ",
      password: "WrongPassword123",
    });

    expect(mocks.signInWithPassword).toHaveBeenCalledWith({
      email: "admin@portfolio.dev",
      password: "WrongPassword123",
    });
    expect(result).toEqual({
      ok: false,
      error: "Invalid email or password.",
    });
  });

  it("revalidates and redirects to /dashboard on successful sign-in", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });

    await expect(
      signInWithPasswordAction({
        email: "admin@portfolio.dev",
        password: "StrongPassword123!",
      }),
    ).rejects.toThrow("NEXT_REDIRECT:/dashboard?login=success");

    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mocks.redirect).toHaveBeenCalledWith("/dashboard?login=success");
  });

  it("signs out and redirects to /", async () => {
    mocks.signOut.mockResolvedValue({ error: null });

    await expect(signOutAction()).rejects.toThrow("NEXT_REDIRECT:/");

    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mocks.redirect).toHaveBeenCalledWith("/");
  });
});
