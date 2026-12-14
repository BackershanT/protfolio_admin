"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type {
  CreateProjectInput,
  ProjectActionResult,
  UpdateProjectInput,
} from "@/features/projects/domain/project";
import {
  createProjectInSupabase,
  deleteProjectInSupabase,
  updateProjectInSupabase,
} from "@/features/projects/infrastructure/supabase-project-repository";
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

function validateProjectPayload(
  input: CreateProjectInput,
): { valid: true; data: CreateProjectInput } | { valid: false; error: string } {
  const name = input.name.trim();
  const description = input.description.trim();
  const imageUrl = input.imageUrl.trim();
  const projectType = input.projectType.trim() || "Website";
  const companyName = (input.companyName ?? "").trim();
  const previewUrl = (input.previewUrl ?? "").trim();
  const githubUrl = (input.githubUrl ?? "").trim();
  const appStoreUrl = (input.appStoreUrl ?? "").trim();
  const playStoreUrl = (input.playStoreUrl ?? "").trim();
  const videosUrl = (input.videosUrl ?? "").trim();
  const readMe = input.readMe ?? "";
  const technologies = Array.from(
    new Set(
      input.technologies
        .map((tech) => tech.trim())
        .filter((tech) => tech.length > 0)
        .slice(0, 15),
    ),
  );

  if (!name) {
    return { valid: false, error: "Project name is required." };
  }
  if (name.length > 120) {
    return {
      valid: false,
      error: "Project name must be 120 characters or fewer.",
    };
  }
  if (description.length > 2000) {
    return {
      valid: false,
      error: "Description must be 2000 characters or fewer.",
    };
  }

  const urlChecks: Array<[string, string]> = [
    ["Image URL", imageUrl],
    ["Preview URL", previewUrl],
    ["GitHub URL", githubUrl],
    ["App Store URL", appStoreUrl],
    ["Play Store URL", playStoreUrl],
    ["Video URL", videosUrl],
  ];

  for (const [label, value] of urlChecks) {
    if (!isSafeUrl(value)) {
      return {
        valid: false,
        error: `${label} must start with https://, http://, or /.`,
      };
    }
  }

  return {
    valid: true,
    data: {
      name,
      description,
      imageUrl,
      projectType,
      companyName,
      technologies,
      githubUrl,
      previewUrl,
      appStoreUrl,
      playStoreUrl,
      videosUrl,
      readMe,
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

export async function createProjectAction(
  input: CreateProjectInput,
): Promise<ProjectActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const parsed = validateProjectPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await createProjectInSupabase(supabase, parsed.data);
  if (result.error || !result.project) {
    return { ok: false, error: result.error ?? "Failed to create project." };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true, project: result.project };
}

export async function updateProjectAction(
  input: UpdateProjectInput,
): Promise<ProjectActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const originalName = input.originalName.trim();
  if (!originalName) {
    return { ok: false, error: "Original project name is required." };
  }

  const parsed = validateProjectPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await updateProjectInSupabase(supabase, {
    ...parsed.data,
    originalName,
  });
  if (result.error || !result.project) {
    return { ok: false, error: result.error ?? "Failed to update project." };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true, project: result.project };
}

export async function deleteProjectAction(
  name: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const trimmedName = name.trim();
  if (!trimmedName) {
    return { ok: false, error: "Project name is required." };
  }

  const result = await deleteProjectInSupabase(supabase, trimmedName);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true };
}
