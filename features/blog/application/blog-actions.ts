"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type {
  BlogActionResult,
  CreateBlogInput,
  UpdateBlogInput,
} from "@/features/blog/domain/blog";
import {
  createBlogInSupabase,
  deleteBlogInSupabase,
  updateBlogInSupabase,
} from "@/features/blog/infrastructure/supabase-blog-repository";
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

function validateBlogPayload(
  input: CreateBlogInput,
): { valid: true; data: CreateBlogInput } | { valid: false; error: string } {
  const title = input.title.trim();
  const description = input.description.trim();
  const imageUrl = input.imageUrl.trim();
  const now = new Date();
  const date = input.date.trim() || now.toISOString().slice(0, 10);
  const time = input.time.trim() || now.toISOString().slice(11, 19);
  const technologies = Array.from(
    new Set(
      input.technologies
        .map((tech) => tech.trim())
        .filter((tech) => tech.length > 0)
        .slice(0, 15),
    ),
  );

  if (!title) {
    return { valid: false, error: "Blog title is required." };
  }
  if (title.length > 160) {
    return {
      valid: false,
      error: "Blog title must be 160 characters or fewer.",
    };
  }
  if (!description) {
    return { valid: false, error: "Blog content is required." };
  }
  if (!isSafeUrl(imageUrl)) {
    return {
      valid: false,
      error: "Cover image URL must start with https://, http://, or /.",
    };
  }

  return {
    valid: true,
    data: {
      title,
      date,
      time,
      technologies,
      description,
      imageUrl,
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

export async function createBlogAction(
  input: CreateBlogInput,
): Promise<BlogActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const parsed = validateBlogPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await createBlogInSupabase(supabase, parsed.data);
  if (result.error || !result.blog) {
    return { ok: false, error: result.error ?? "Failed to create blog post." };
  }

  revalidatePath("/blog");
  revalidatePath("/dashboard");
  return { ok: true, blog: result.blog };
}

export async function updateBlogAction(
  input: UpdateBlogInput,
): Promise<BlogActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const originalTitle = input.originalTitle.trim();
  if (!originalTitle) {
    return { ok: false, error: "Original blog title is required." };
  }

  const parsed = validateBlogPayload(input);
  if (!parsed.valid) {
    return { ok: false, error: parsed.error };
  }

  const result = await updateBlogInSupabase(supabase, {
    ...parsed.data,
    originalTitle,
  });
  if (result.error || !result.blog) {
    return { ok: false, error: result.error ?? "Failed to update blog post." };
  }

  revalidatePath("/blog");
  revalidatePath("/dashboard");
  return { ok: true, blog: result.blog };
}

export async function deleteBlogAction(
  title: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    return { ok: false, error: "Blog title is required." };
  }

  const result = await deleteBlogInSupabase(supabase, trimmedTitle);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/blog");
  revalidatePath("/dashboard");
  return { ok: true };
}
