"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type {
  CreateSkillInput,
  SkillActionResult,
  UpdateSkillInput,
} from "@/features/skills/domain/skill";
import {
  createSkillInSupabase,
  deleteSkillInSupabase,
  updateSkillInSupabase,
} from "@/features/skills/infrastructure/supabase-skill-repository";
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

function validateSkillPayload(
  input: CreateSkillInput,
): { valid: true; data: CreateSkillInput } | { valid: false; error: string } {
  const name = input.name.trim();
  const image = input.image.trim();
  const isActive = Boolean(input.isActive);

  if (!name) {
    return { valid: false, error: "Skill name is required." };
  }
  if (name.length > 80) {
    return {
      valid: false,
      error: "Skill name must be 80 characters or fewer.",
    };
  }
  if (!isSafeUrl(image)) {
    return {
      valid: false,
      error: "Icon URL must start with https://, http://, or /.",
    };
  }

  return {
    valid: true,
    data: {
      name,
      image,
      isActive,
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

export async function createSkillAction(
  input: CreateSkillInput,
): Promise<SkillActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const parsed = validateSkillPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await createSkillInSupabase(supabase, parsed.data);
  if (result.error || !result.skill) {
    return { ok: false, error: result.error ?? "Failed to create skill." };
  }

  revalidatePath("/skills");
  revalidatePath("/dashboard");
  return { ok: true, skill: result.skill };
}

export async function updateSkillAction(
  input: UpdateSkillInput,
): Promise<SkillActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  if (!Number.isInteger(input.id) || input.id <= 0) {
    return { ok: false, error: "Valid skill ID is required." };
  }

  const parsed = validateSkillPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await updateSkillInSupabase(supabase, {
    ...parsed.data,
    id: input.id,
  });
  if (result.error || !result.skill) {
    return { ok: false, error: result.error ?? "Failed to update skill." };
  }

  revalidatePath("/skills");
  revalidatePath("/dashboard");
  return { ok: true, skill: result.skill };
}

export async function deleteSkillAction(
  id: number,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, error: "Valid skill ID is required." };
  }

  const result = await deleteSkillInSupabase(supabase, id);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/skills");
  revalidatePath("/dashboard");
  return { ok: true };
}
