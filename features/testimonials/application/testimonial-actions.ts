"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type {
  CreateTestimonialInput,
  TestimonialActionResult,
  UpdateTestimonialInput,
} from "@/features/testimonials/domain/testimonial";
import {
  createTestimonialInSupabase,
  deleteTestimonialInSupabase,
  updateTestimonialInSupabase,
} from "@/features/testimonials/infrastructure/supabase-testimonial-repository";
import { createClient } from "@/utils/supabase/server";

function isSafeUrl(raw: string): boolean {
  if (!raw) {
    return true;
  }
  if (raw.startsWith("/")) {
    return !raw.startsWith("//");
  }
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function validateTestimonialPayload(
  input: CreateTestimonialInput,
):
  | { valid: true; data: CreateTestimonialInput }
  | { valid: false; error: string } {
  const name = input.name.trim();
  const role = input.role.trim();
  const company = input.company.trim();
  const content = input.content.trim();
  const avatarUrl = input.avatarUrl.trim();
  const rating = Number.isFinite(input.rating)
    ? Math.min(Math.max(Math.round(input.rating), 1), 5)
    : 5;
  const isFeatured = Boolean(input.isFeatured);

  if (!name) {
    return { valid: false, error: "Author name is required." };
  }
  if (name.length > 120) {
    return {
      valid: false,
      error: "Author name must be 120 characters or fewer.",
    };
  }
  if (!content) {
    return { valid: false, error: "Testimonial quote is required." };
  }
  if (content.length > 2000) {
    return {
      valid: false,
      error: "Testimonial quote must be 2000 characters or fewer.",
    };
  }
  if (role.length > 100) {
    return { valid: false, error: "Role must be 100 characters or fewer." };
  }
  if (company.length > 120) {
    return { valid: false, error: "Company must be 120 characters or fewer." };
  }
  if (!isSafeUrl(avatarUrl)) {
    return {
      valid: false,
      error: "Avatar URL must start with https://, http://, or /.",
    };
  }

  return {
    valid: true,
    data: {
      name,
      role,
      company,
      content,
      avatarUrl,
      rating,
      isFeatured,
    },
  };
}

async function requireAuthenticatedClient() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return supabase;
}

export async function createTestimonialAction(
  input: CreateTestimonialInput,
): Promise<TestimonialActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const parsed = validateTestimonialPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await createTestimonialInSupabase(supabase, parsed.data);
  if (result.error || !result.testimonial) {
    return {
      ok: false,
      error: result.error ?? "Failed to create testimonial.",
    };
  }

  revalidatePath("/testimonials");
  revalidatePath("/dashboard");
  return { ok: true, testimonial: result.testimonial };
}

export async function updateTestimonialAction(
  input: UpdateTestimonialInput,
): Promise<TestimonialActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  if (!Number.isInteger(input.id) || input.id <= 0) {
    return { ok: false, error: "Valid testimonial ID is required." };
  }

  const parsed = validateTestimonialPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await updateTestimonialInSupabase(supabase, {
    ...parsed.data,
    id: input.id,
  });
  if (result.error || !result.testimonial) {
    return {
      ok: false,
      error: result.error ?? "Failed to update testimonial.",
    };
  }

  revalidatePath("/testimonials");
  revalidatePath("/dashboard");
  return { ok: true, testimonial: result.testimonial };
}

export async function deleteTestimonialAction(
  id: number,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "Valid testimonial ID is required." };
  }

  const result = await deleteTestimonialInSupabase(supabase, id);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/testimonials");
  revalidatePath("/dashboard");
  return { ok: true };
}
