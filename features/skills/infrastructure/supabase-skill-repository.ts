import type {
  CreateSkillInput,
  Skill,
  SkillListResult,
  UpdateSkillInput,
} from "@/features/skills/domain/skill";
import type { createClient } from "@/utils/supabase/server";

interface SkillRow {
  id: number;
  name: string;
  image: string | null;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

const SKILL_SELECT_COLUMNS =
  "id, name, image, is_active, created_at, updated_at";

function mapRowToSkill(row: SkillRow): Skill {
  return {
    id: row.id,
    name: row.name,
    image: row.image ?? "",
    isActive: row.is_active ?? true,
    createdAt: row.created_at ?? "",
    updatedAt: row.updated_at ?? "",
  };
}

export async function listSkillsFromSupabase(
  supabase: SupabaseServerClient,
): Promise<SkillListResult> {
  const { data, error } = await supabase
    .from("skills")
    .select(SKILL_SELECT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      skills: [],
      error: `Unable to load skills: ${error.message}`,
    };
  }

  return {
    skills: ((data ?? []) as SkillRow[]).map(mapRowToSkill),
  };
}

export async function createSkillInSupabase(
  supabase: SupabaseServerClient,
  input: CreateSkillInput,
): Promise<{ skill?: Skill; error?: string }> {
  const { data, error } = await supabase
    .from("skills")
    .insert({
      name: input.name,
      image: input.image,
      is_active: input.isActive,
    })
    .select(SKILL_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not create skill. Please try again.",
    };
  }

  return { skill: mapRowToSkill(data as SkillRow) };
}

export async function updateSkillInSupabase(
  supabase: SupabaseServerClient,
  input: UpdateSkillInput,
): Promise<{ skill?: Skill; error?: string }> {
  const { data, error } = await supabase
    .from("skills")
    .update({
      name: input.name,
      image: input.image,
      is_active: input.isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .select(SKILL_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not update skill. Please try again.",
    };
  }

  return { skill: mapRowToSkill(data as SkillRow) };
}

export async function deleteSkillInSupabase(
  supabase: SupabaseServerClient,
  id: number,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("skills").delete().eq("id", id);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not delete skill. Please try again.",
    };
  }

  return { ok: true };
}
