import type {
  BlogListResult,
  BlogPost,
  CreateBlogInput,
  UpdateBlogInput,
} from "@/features/blog/domain/blog";
import type { createClient } from "@/utils/supabase/server";

interface BlogRow {
  title: string;
  date: string | null;
  time: string | null;
  technologies: string[] | null;
  description: string | null;
  image_url: string | null;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

const BLOG_SELECT_COLUMNS =
  "title, date, time, technologies, description, image_url";

function mapRowToBlog(row: BlogRow): BlogPost {
  return {
    title: row.title,
    date: row.date ?? "",
    time: row.time ?? "",
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    description: row.description ?? "",
    imageUrl: row.image_url ?? "",
  };
}

export async function listBlogsFromSupabase(
  supabase: SupabaseServerClient,
): Promise<BlogListResult> {
  const { data, error } = await supabase
    .from("blogs")
    .select(BLOG_SELECT_COLUMNS)
    .order("date", { ascending: false });

  if (error) {
    return {
      blogs: [],
      error: `Unable to load blogs: ${error.message}`,
    };
  }

  return {
    blogs: ((data ?? []) as BlogRow[]).map(mapRowToBlog),
  };
}

export async function createBlogInSupabase(
  supabase: SupabaseServerClient,
  input: CreateBlogInput,
): Promise<{ blog?: BlogPost; error?: string }> {
  const { data, error } = await supabase
    .from("blogs")
    .insert({
      title: input.title,
      date: input.date,
      time: input.time,
      technologies: input.technologies,
      description: input.description,
      image_url: input.imageUrl,
    })
    .select(BLOG_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not create blog post. Please try again.",
    };
  }

  return { blog: mapRowToBlog(data as BlogRow) };
}

export async function updateBlogInSupabase(
  supabase: SupabaseServerClient,
  input: UpdateBlogInput,
): Promise<{ blog?: BlogPost; error?: string }> {
  const { data, error } = await supabase
    .from("blogs")
    .update({
      title: input.title,
      date: input.date,
      time: input.time,
      technologies: input.technologies,
      description: input.description,
      image_url: input.imageUrl,
    })
    .eq("title", input.originalTitle)
    .select(BLOG_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not update blog post. Please try again.",
    };
  }

  return { blog: mapRowToBlog(data as BlogRow) };
}

export async function deleteBlogInSupabase(
  supabase: SupabaseServerClient,
  title: string,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("blogs").delete().eq("title", title);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not delete blog post. Please try again.",
    };
  }

  return { ok: true };
}
