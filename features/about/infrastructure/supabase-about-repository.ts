import type {
  AboutFeature,
  AboutListResult,
  CreateAboutFeatureInput,
  UpdateAboutFeatureInput,
} from "@/features/about/domain/about";
import type { createClient } from "@/utils/supabase/server";

interface AboutFeatureRow {
  id: string;
  title: string;
  description: string | null;
  icon_name: string | null;
  sort_order: number | null;
  created_at: string | null;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

const ABOUT_SELECT_COLUMNS =
  "id, title, description, icon_name, sort_order, created_at";

function mapRowToAboutFeature(row: AboutFeatureRow): AboutFeature {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    iconName: row.icon_name ?? "code",
    sortOrder: typeof row.sort_order === "number" ? row.sort_order : 1,
    createdAt: row.created_at ?? "",
  };
}

export async function listAboutFeaturesFromSupabase(
  supabase: SupabaseServerClient,
): Promise<AboutListResult> {
  const { data, error } = await supabase
    .from("about_features")
    .select(ABOUT_SELECT_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) {
    return {
      features: [],
      error: `Unable to load About Me highlights: ${error.message}`,
    };
  }

  return {
    features: ((data ?? []) as AboutFeatureRow[]).map(mapRowToAboutFeature),
  };
}

export async function createAboutFeatureInSupabase(
  supabase: SupabaseServerClient,
  input: CreateAboutFeatureInput,
): Promise<{ feature?: AboutFeature; error?: string }> {
  const { data, error } = await supabase
    .from("about_features")
    .insert({
      title: input.title,
      description: input.description,
      icon_name: input.iconName,
      sort_order: input.sortOrder,
    })
    .select(ABOUT_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not create highlight. Please try again.",
    };
  }

  return { feature: mapRowToAboutFeature(data as AboutFeatureRow) };
}

export async function updateAboutFeatureInSupabase(
  supabase: SupabaseServerClient,
  input: UpdateAboutFeatureInput,
): Promise<{ feature?: AboutFeature; error?: string }> {
  const { data, error } = await supabase
    .from("about_features")
    .update({
      title: input.title,
      description: input.description,
      icon_name: input.iconName,
      sort_order: input.sortOrder,
    })
    .eq("id", input.id)
    .select(ABOUT_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not update highlight. Please try again.",
    };
  }

  return { feature: mapRowToAboutFeature(data as AboutFeatureRow) };
}

export async function deleteAboutFeatureInSupabase(
  supabase: SupabaseServerClient,
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("about_features").delete().eq("id", id);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not delete highlight. Please try again.",
    };
  }

  return { ok: true };
}
