import type {
  CreateTestimonialInput,
  Testimonial,
  TestimonialListResult,
  UpdateTestimonialInput,
} from "@/features/testimonials/domain/testimonial";
import type { createClient } from "@/utils/supabase/server";

interface TestimonialRow {
  id: number;
  name: string;
  role: string | null;
  company: string | null;
  content: string | null;
  avatarUrl: string | null;
  rating: number | null;
  is_featured: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

const TESTIMONIAL_SELECT_COLUMNS =
  "id, name, role, company, content, avatarUrl, rating, is_featured, created_at, updated_at";

function clampRating(value: number | null): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 5;
  }
  return Math.min(Math.max(Math.round(value), 1), 5);
}

function mapRowToTestimonial(row: TestimonialRow): Testimonial {
  return {
    id: row.id,
    name: row.name,
    role: row.role ?? "",
    company: row.company ?? "",
    content: row.content ?? "",
    avatarUrl: row.avatarUrl ?? "",
    rating: clampRating(row.rating),
    isFeatured: Boolean(row.is_featured),
    createdAt: row.created_at ?? "",
    updatedAt: row.updated_at ?? "",
  };
}

export async function listTestimonialsFromSupabase(
  supabase: SupabaseServerClient,
): Promise<TestimonialListResult> {
  const { data, error } = await supabase
    .from("testimonials")
    .select(TESTIMONIAL_SELECT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      testimonials: [],
      error: `Unable to load testimonials: ${error.message}`,
    };
  }

  return {
    testimonials: ((data ?? []) as TestimonialRow[]).map(mapRowToTestimonial),
  };
}

export async function createTestimonialInSupabase(
  supabase: SupabaseServerClient,
  input: CreateTestimonialInput,
): Promise<{ testimonial?: Testimonial; error?: string }> {
  const { data, error } = await supabase
    .from("testimonials")
    .insert({
      name: input.name,
      role: input.role,
      company: input.company,
      content: input.content,
      avatarUrl: input.avatarUrl,
      rating: input.rating,
      is_featured: input.isFeatured,
    })
    .select(TESTIMONIAL_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not create testimonial. Please try again.",
    };
  }

  return { testimonial: mapRowToTestimonial(data as TestimonialRow) };
}

export async function updateTestimonialInSupabase(
  supabase: SupabaseServerClient,
  input: UpdateTestimonialInput,
): Promise<{ testimonial?: Testimonial; error?: string }> {
  const { data, error } = await supabase
    .from("testimonials")
    .update({
      name: input.name,
      role: input.role,
      company: input.company,
      content: input.content,
      avatarUrl: input.avatarUrl,
      rating: input.rating,
      is_featured: input.isFeatured,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .select(TESTIMONIAL_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not update testimonial. Please try again.",
    };
  }

  return { testimonial: mapRowToTestimonial(data as TestimonialRow) };
}

export async function deleteTestimonialInSupabase(
  supabase: SupabaseServerClient,
  id: number,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("testimonials").delete().eq("id", id);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not delete testimonial. Please try again.",
    };
  }

  return { ok: true };
}
