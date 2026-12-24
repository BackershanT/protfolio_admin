"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type { MessageActionResult } from "@/features/messages/domain/message";
import {
  deleteMessageInSupabase,
  toggleMessageReadInSupabase,
} from "@/features/messages/infrastructure/supabase-message-repository";
import { createClient } from "@/utils/supabase/server";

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

export async function toggleMessageReadAction(
  id: string,
  nextIsRead: boolean,
): Promise<MessageActionResult> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false, error: "Message ID is required." };
  }

  const result = await toggleMessageReadInSupabase(
    supabase,
    trimmedId,
    Boolean(nextIsRead),
  );
  if (result.error || !result.message) {
    return {
      ok: false,
      error: result.error ?? "Failed to update message status.",
    };
  }

  revalidatePath("/messages");
  revalidatePath("/dashboard");
  return { ok: true, message: result.message };
}

export async function deleteMessageAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await requireAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Authentication required." };
  }

  const trimmedId = id.trim();
  if (!trimmedId) {
    return { ok: false, error: "Message ID is required." };
  }

  const result = await deleteMessageInSupabase(supabase, trimmedId);
  if (!result.ok) {
    return result;
  }

  revalidatePath("/messages");
  revalidatePath("/dashboard");
  return { ok: true };
}
