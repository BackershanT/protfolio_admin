"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type {
  LoginCredentials,
  LoginResult,
} from "@/features/auth/presentation/login-form";
import { createClient } from "@/utils/supabase/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Server Action that validates credentials and signs in via Supabase Auth.
 */
export async function signInWithPasswordAction(
  credentials: LoginCredentials,
): Promise<LoginResult> {
  const email = credentials.email.trim();
  const password = credentials.password;

  if (!email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }

  if (!password || password.length < 8) {
    return {
      ok: false,
      error: "Password must be at least 8 characters.",
    };
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        ok: false,
        error: "Please confirm your email address before signing in.",
      };
    }
    return { ok: false, error: "Invalid email or password." };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard?login=success");
}

/**
 * Server Action that signs out the current Supabase session and returns to `/`.
 */
export async function signOutAction(): Promise<void> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/");
}
