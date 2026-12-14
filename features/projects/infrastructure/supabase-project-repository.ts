import type {
  CreateProjectInput,
  Project,
  ProjectListResult,
  UpdateProjectInput,
} from "@/features/projects/domain/project";
import type { createClient } from "@/utils/supabase/server";

interface ProjectRow {
  name: string;
  image_url: string | null;
  description: string | null;
  technologies: string[] | null;
  read_me: string | null;
  github_url: string | null;
  preview_url: string | null;
  app_store_url: string | null;
  play_store_url: string | null;
  screenshots: string[] | null;
  videos_url: string | null;
  company_name: string | null;
  project_type: string | null;
  types: string[] | null;
  created_at: string | null;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

const PROJECT_SELECT_COLUMNS =
  "name, image_url, description, technologies, read_me, github_url, preview_url, app_store_url, play_store_url, screenshots, videos_url, company_name, project_type, types, created_at";

function mapRowToProject(row: ProjectRow): Project {
  return {
    name: row.name,
    imageUrl: row.image_url ?? "",
    description: row.description ?? "",
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    readMe: row.read_me ?? "",
    githubUrl: row.github_url ?? "",
    previewUrl: row.preview_url ?? "",
    appStoreUrl: row.app_store_url ?? "",
    playStoreUrl: row.play_store_url ?? "",
    screenshots: Array.isArray(row.screenshots) ? row.screenshots : [],
    videosUrl: row.videos_url ?? "",
    companyName: row.company_name ?? "",
    projectType: row.project_type ?? "Website",
    types: Array.isArray(row.types) ? row.types : [],
    createdAt: row.created_at ?? "",
  };
}

export async function listProjectsFromSupabase(
  supabase: SupabaseServerClient,
): Promise<ProjectListResult> {
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      projects: [],
      error: `Unable to load projects: ${error.message}`,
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
      name: input.name,
      description: input.description,
      image_url: input.imageUrl,
      project_type: input.projectType,
      company_name: input.companyName ?? "",
      technologies: input.technologies,
      github_url: input.githubUrl ?? "",
      preview_url: input.previewUrl ?? "",
      app_store_url: input.appStoreUrl ?? "",
      play_store_url: input.playStoreUrl ?? "",
      videos_url: input.videosUrl ?? "",
      read_me: input.readMe ?? "",
      screenshots: [],
      types: input.projectType ? [input.projectType] : [],
    })
    .select(PROJECT_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not create project. Please try again.",
    };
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
      name: input.name,
      description: input.description,
      image_url: input.imageUrl,
      project_type: input.projectType,
      company_name: input.companyName ?? "",
      technologies: input.technologies,
      github_url: input.githubUrl ?? "",
      preview_url: input.previewUrl ?? "",
      app_store_url: input.appStoreUrl ?? "",
      play_store_url: input.playStoreUrl ?? "",
      videos_url: input.videosUrl ?? "",
      read_me: input.readMe ?? "",
      types: input.projectType ? [input.projectType] : [],
    })
    .eq("name", input.originalName)
    .select(PROJECT_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not update project. Please try again.",
    };
  }

  return { project: mapRowToProject(data as ProjectRow) };
}

export async function deleteProjectInSupabase(
  supabase: SupabaseServerClient,
  name: string,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("projects").delete().eq("name", name);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not delete project. Please try again.",
    };
  }

  return { ok: true };
}
