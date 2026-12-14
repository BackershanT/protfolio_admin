"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/ui/button";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Input } from "@/shared/components/ui/input";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResult {
  ok: boolean;
  error?: string;
}

export interface LoginFormProps {
  /** Optional authentication handler injected from the application/delivery layer. */
  onAuthenticate?: (credentials: LoginCredentials) => Promise<LoginResult>;
  /** Optional initial email value. */
  defaultEmail?: string;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials(values: LoginCredentials): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = values.email.trim();

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
        <path d="m2 2 20 20" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/**
 * Interactive admin sign-in form built with shared `Input`, `Button`, and `ErrorState` UI primitives.
 */
export function LoginForm({
  onAuthenticate,
  defaultEmail = "",
}: LoginFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  async function submitCredentials() {
    setFormError(null);
    setIsAuthenticated(false);

    const validationErrors = validateCredentials({ email, password });
    if (validationErrors.email || validationErrors.password) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});

    if (!onAuthenticate) {
      setFormError(
        "Authentication service is not configured yet. Connect an auth handler to sign in.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onAuthenticate({
        email: email.trim(),
        password,
      });

      if (!result.ok) {
        setFormError(result.error ?? "Invalid email or password.");
        return;
      }

      setIsAuthenticated(true);
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitCredentials();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Admin sign in"
      className="flex w-full flex-col gap-5"
    >
      {formError ? (
        <ErrorState
          size="sm"
          title="Sign in failed"
          message={formError}
          onRetry={() => {
            void submitCredentials();
          }}
          retryLabel="Retry"
          isRetrying={isSubmitting}
        />
      ) : null}

      {isAuthenticated ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-border bg-muted px-4 py-3 text-sm font-medium text-foreground"
        >
          Signed in successfully. Redirecting to your admin workspace...
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="admin@portfolio.dev"
          required
          value={email}
          error={fieldErrors.email}
          disabled={isSubmitting}
          leftElement={<MailIcon />}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
        />

        <Input
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          value={password}
          error={fieldErrors.password}
          disabled={isSubmitting}
          leftElement={<LockIcon />}
          rightElement={
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              disabled={isSubmitting}
              onClick={() => setShowPassword((prev) => !prev)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <EyeIcon visible={showPassword} />
            </button>
          }
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
        />
        <Button
          variant="tertiary"
          size="sm"
          disabled={isSubmitting}
          className="self-end"
        >
          Forgot password?
        </Button>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>


      </div>
    </form>
  );
}
