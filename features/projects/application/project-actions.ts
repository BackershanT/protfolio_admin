"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type {
  CreateProjectInput,
  ProjectActionResult,
  ProjectStatus,
  UpdateProjectInput,
} from "@/features/projects/domain/project";
import {
  createProjectInSupabase,
  deleteProjectInSupabase,
  updateProjectInSupabase,
} from "@/features/projects/infrastructure/supabase-project-repository";
import { createClient } from "@/utils/supabase/server";

const ALLOWED_STATUSES: ReadonlySet<ProjectStatus> = new Set([
  "draft",
  "published",
]);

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
  const title = input.title.trim();
  const description = input.description.trim();
  const imageUrl = input.imageUrl.trim();
  const liveUrl = (input.liveUrl ?? "").trim();
  const repoUrl = (input.repoUrl ?? "").trim();
  const status: ProjectStatus = ALLOWED_STATUSES.has(input.status)
    ? input.status
    : "draft";
  const tags = Array.from(
    new Set(
      input.tags
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
        .slice(0, 10),
    ),
  );

  if (!title) {
    return { valid: false, error: "Project title is required." };
  }
  if (title.length > 120) {
    return {
      valid: false,
      error: "Project title must be 120 characters or fewer.",
    };
  }
  if (description.length > 1000) {
    return {
      valid: false,
      error: "Description must be 1000 characters or fewer.",
    };
  }
  if (!isSafeUrl(imageUrl)) {
    return {
      valid: false,
      error: "Image URL must start with https://, http://, or /.",
    };
  }
  if (!isSafeUrl(liveUrl)) {
    return {
      valid: false,
      error: "Live URL must start with https://, http://, or /.",
    };
  }
  if (!isSafeUrl(repoUrl)) {
    return {
      valid: false,
      error: "Repository URL must start with https://, http://, or /.",
    };
  }

  return {
    valid: true,
    data: {
      title,
      description,
      imageUrl,
      status,
      tags,
      liveUrl,
      repoUrl,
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

  const id = input.id.trim();
  if (!id) {
    return { ok: false, error: "Project ID is required." };
  }

  const parsed = validateProjectPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await updateProjectInSupabase(supabase, {
    ...parsed.data,
    id,
  });
  if (result.error || !result.project) {
    return { ok: false, error: result.error ?? "Failed to update project." };
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true, project: result.project };
}

export async function deleteProjectAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false, error: "Project ID is required." };
  }

  const result = await deleteProjectInSupabase(supabase, trimmedId);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true };
}
