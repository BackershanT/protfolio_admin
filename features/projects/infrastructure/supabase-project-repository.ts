import type {
  CreateProjectInput,
  Project,
  ProjectListResult,
  ProjectStatus,
  UpdateProjectInput,
} from "@/features/projects/domain/project";
import type { createClient } from "@/utils/supabase/server";

interface ProjectRow {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  status: string | null;
  tags: string[] | null;
  live_url: string | null;
  repo_url: string | null;
  created_at: string;
  updated_at: string;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

function normalizeStatus(status: string | null): ProjectStatus {
  return status === "published" ? "published" : "draft";
}

function mapRowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    imageUrl: row.image_url ?? "",
    status: normalizeStatus(row.status),
    tags: Array.isArray(row.tags) ? row.tags : [],
    liveUrl: row.live_url ?? "",
    repoUrl: row.repo_url ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isMissingTableError(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.toLowerCase().includes("could not find the table"))
  );
}

export async function listProjectsFromSupabase(
  supabase: SupabaseServerClient,
): Promise<ProjectListResult> {
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, title, description, image_url, status, tags, live_url, repo_url, created_at, updated_at",
    )
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableError(error)) {
      return {
        projects: [],
        tableMissing: true,
        error:
          "The `projects` table does not exist in Supabase yet. Create it to persist projects.",
      };
    }

    return {
      projects: [],
      error: "Unable to load projects right now.",
    };
  }

  return {
    projects: ((data ?? []) as ProjectRow[]).map(mapRowToProject),
  };
}

export async function createProjectInSupabase(
  supabase: SupabaseServerClient,
  input: CreateProjectInput,
): Promise<{ project?: Project; error?: string }> {
  const { data, error } = await supabase
    .from("projects")
    .insert({
      title: input.title,
      description: input.description,
      image_url: input.imageUrl,
      status: input.status,
      tags: input.tags,
      live_url: input.liveUrl ?? "",
      repo_url: input.repoUrl ?? "",
    })
    .select(
      "id, title, description, image_url, status, tags, live_url, repo_url, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    if (error && isMissingTableError(error)) {
      return {
        error: "Create the `projects` table in Supabase before saving projects.",
      };
    }
    return { error: "Could not create project. Please try again." };
  }

  return { project: mapRowToProject(data as ProjectRow) };
}

export async function updateProjectInSupabase(
  supabase: SupabaseServerClient,
  input: UpdateProjectInput,
): Promise<{ project?: Project; error?: string }> {
  const { data, error } = await supabase
    .from("projects")
    .update({
      title: input.title,
      description: input.description,
      image_url: input.imageUrl,
      status: input.status,
      tags: input.tags,
      live_url: input.liveUrl ?? "",
      repo_url: input.repoUrl ?? "",
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .select(
      "id, title, description, image_url, status, tags, live_url, repo_url, created_at, updated_at",
    )
    .single();

  if (error || !data) {
    return { error: "Could not update project. Please try again." };
  }

  return { project: mapRowToProject(data as ProjectRow) };
}

export async function deleteProjectInSupabase(
  supabase: SupabaseServerClient,
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return { ok: false, error: "Could not delete project. Please try again." };
  }

  return { ok: true };
}
