import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { LoginForm } from "@/features/auth/presentation/login-form";

vi.mock("next/image", () => ({
  default: ({
    alt,
    src,
    className,
  }: {
    alt: string;
    src: string;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} className={className} />
  ),
}));

afterEach(() => {
  cleanup();
});

describe("Home login screen", () => {
  it("renders the split-screen login section and desktop showcase picture", () => {
    const { container } = render(<Home />);

    const splitGrid = container.firstElementChild;
    expect(splitGrid?.className).toContain("grid-cols-1");
    expect(splitGrid?.className).toContain("lg:grid-cols-2");

    expect(
      screen.getByRole("heading", { name: /sign in to your account/i }),
    ).toBeDefined();
    expect(screen.getByLabelText(/email address/i)).toBeDefined();
    expect(screen.getByLabelText(/^password/i)).toBeDefined();
    expect(screen.getByRole("button", { name: /^sign in$/i })).toBeDefined();

    const showcaseAside = screen.getByLabelText(/portfolio studio showcase/i);
    expect(showcaseAside.className).toContain("hidden");
    expect(showcaseAside.className).toContain("lg:block");

    const showcaseImage = screen.getByAltText(
      /minimalist dark slate creative studio desk/i,
    );
    expect(showcaseImage.getAttribute("src")).toBe("/login-showcase.jpg");
  });
});

describe("LoginForm", () => {
  it("shows validation errors when submitted with empty fields", async () => {
    render(<LoginForm />);

    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByText("Email address is required.")).toBeDefined();
    expect(screen.getByText("Password is required.")).toBeDefined();
    expect(
      screen.getByLabelText(/email address/i).getAttribute("aria-invalid"),
    ).toBe("true");
    expect(
      screen.getByLabelText(/^password/i).getAttribute("aria-invalid"),
    ).toBe("true");
  });

  it("validates email format and minimum password length", async () => {
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "invalid-email" },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: "short" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByText("Enter a valid email address.")).toBeDefined();
    expect(
      screen.getByText("Password must be at least 8 characters."),
    ).toBeDefined();
  });

  it("toggles password visibility via the input right-element button", () => {
    render(<LoginForm />);

    const passwordInput = screen.getByLabelText(/^password/i);
    expect(passwordInput.getAttribute("type")).toBe("password");

    const toggleButton = screen.getByRole("button", { name: /show password/i });
    expect(toggleButton.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(toggleButton);

    expect(passwordInput.getAttribute("type")).toBe("text");
    const hideButton = screen.getByRole("button", { name: /hide password/i });
    expect(hideButton.getAttribute("aria-pressed")).toBe("true");
  });

  it("submits trimmed credentials, shows loading state, and renders success status", async () => {
    let resolveAuth: ((value: { ok: boolean }) => void) | undefined;
    const onAuthenticate = vi.fn(
      () =>
        new Promise<{ ok: boolean }>((resolve) => {
          resolveAuth = resolve;
        }),
    );

    render(<LoginForm onAuthenticate={onAuthenticate} />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "  admin@portfolio.dev  " },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: "StrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(onAuthenticate).toHaveBeenCalledWith({
      email: "admin@portfolio.dev",
      password: "StrongPass123!",
    });
    expect(screen.getByRole("button", { name: /signing in/i })).toBeDefined();

    resolveAuth?.({ ok: true });

    expect(
      await screen.findByText(/signed in successfully/i),
    ).toBeDefined();
  });

  it("renders ErrorState on authentication failure and allows retry", async () => {
    const onAuthenticate = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, error: "Invalid email or password." })
      .mockResolvedValueOnce({ ok: true });

    render(<LoginForm onAuthenticate={onAuthenticate} />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "admin@portfolio.dev" },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: "WrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(await screen.findByText("Sign in failed")).toBeDefined();
    expect(screen.getByText("Invalid email or password.")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /^retry$/i }));

    await waitFor(() => {
      expect(onAuthenticate).toHaveBeenCalledTimes(2);
    });
    expect(
      await screen.findByText(/signed in successfully/i),
    ).toBeDefined();
  });

  it("shows an error state instead of faking login when no auth handler is wired", async () => {
    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "admin@portfolio.dev" },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: "StrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByText(/authentication service is not configured yet/i),
    ).toBeDefined();
  });
});
