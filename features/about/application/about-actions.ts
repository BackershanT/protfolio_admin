"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type {
  AboutActionResult,
  CreateAboutFeatureInput,
  UpdateAboutFeatureInput,
} from "@/features/about/domain/about";
import {
  createAboutFeatureInSupabase,
  deleteAboutFeatureInSupabase,
  updateAboutFeatureInSupabase,
} from "@/features/about/infrastructure/supabase-about-repository";
import { createClient } from "@/utils/supabase/server";

function validateAboutPayload(
  input: CreateAboutFeatureInput,
):
  | { valid: true; data: CreateAboutFeatureInput }
  | { valid: false; error: string } {
  const title = input.title.trim();
  const description = input.description.trim();
  const iconName = input.iconName.trim() || "code";
  const sortOrder = Number.isFinite(input.sortOrder)
    ? Math.min(Math.max(Math.round(input.sortOrder), 1), 999)
    : 1;

  if (!title) {
    return { valid: false, error: "Title is required." };
  }
  if (title.length > 120) {
    return { valid: false, error: "Title must be 120 characters or fewer." };
  }
  if (!description) {
    return { valid: false, error: "Description is required." };
  }
  if (description.length > 1000) {
    return {
      valid: false,
      error: "Description must be 1000 characters or fewer.",
    };
  }
  if (iconName.length > 50) {
    return {
      valid: false,
      error: "Icon name must be 50 characters or fewer.",
    };
  }

  return {
    valid: true,
    data: {
      title,
      description,
      iconName,
      sortOrder,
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

export async function createAboutFeatureAction(
  input: CreateAboutFeatureInput,
): Promise<AboutActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const parsed = validateAboutPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await createAboutFeatureInSupabase(supabase, parsed.data);
  if (result.error || !result.feature) {
    return {
      ok: false,
      error: result.error ?? "Failed to create highlight.",
    };
  }

  revalidatePath("/about");
  revalidatePath("/dashboard");
  return { ok: true, feature: result.feature };
}

export async function updateAboutFeatureAction(
  input: UpdateAboutFeatureInput,
): Promise<AboutActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const id = input.id.trim();
  if (!id) {
    return { ok: false, error: "Highlight ID is required." };
  }

  const parsed = validateAboutPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await updateAboutFeatureInSupabase(supabase, {
    ...parsed.data,
    id,
  });
  if (result.error || !result.feature) {
    return {
      ok: false,
      error: result.error ?? "Failed to update highlight.",
    };
  }

  revalidatePath("/about");
  revalidatePath("/dashboard");
  return { ok: true, feature: result.feature };
}

export async function deleteAboutFeatureAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false, error: "Highlight ID is required." };
  }

  const result = await deleteAboutFeatureInSupabase(supabase, trimmedId);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/about");
  revalidatePath("/dashboard");
  return { ok: true };
}
