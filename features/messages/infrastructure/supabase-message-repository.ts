import type {
  ContactMessage,
  MessageListResult,
} from "@/features/messages/domain/message";
import type { createClient } from "@/utils/supabase/server";

interface ContactRow {
  id: string | number;
  name: string | null;
  email: string | null;
  message: string | null;
  is_read: boolean | null;
  created_at: string | null;
}

type SupabaseServerClient = ReturnType<typeof createClient>;

const CONTACT_SELECT_COLUMNS =
  "id, name, email, message, is_read, created_at";

function mapRowToMessage(row: ContactRow): ContactMessage {
  return {
    id: String(row.id),
    name: row.name ?? "Anonymous",
    email: row.email ?? "",
    message: row.message ?? "",
    isRead: Boolean(row.is_read),
    createdAt: row.created_at ?? "",
  };
}

export async function listMessagesFromSupabase(
  supabase: SupabaseServerClient,
): Promise<MessageListResult> {
  const { data, error } = await supabase
    .from("contacts")
    .select(CONTACT_SELECT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      messages: [],
      error: `Unable to load messages: ${error.message}`,
    };
  }

  return {
    messages: ((data ?? []) as ContactRow[]).map(mapRowToMessage),
  };
}

export async function toggleMessageReadInSupabase(
  supabase: SupabaseServerClient,
  id: string,
  isRead: boolean,
): Promise<{ message?: ContactMessage; error?: string }> {
  const { data, error } = await supabase
    .from("contacts")
    .update({ is_read: isRead })
    .eq("id", id)
    .select(CONTACT_SELECT_COLUMNS)
    .single();

  if (error || !data) {
    return {
      error: error?.message ?? "Could not update message status.",
    };
  }

  return { message: mapRowToMessage(data as ContactRow) };
}

export async function deleteMessageInSupabase(
  supabase: SupabaseServerClient,
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const { error } = await supabase.from("contacts").delete().eq("id", id);

  if (error) {
    return {
      ok: false,
      error: error.message || "Could not delete message. Please try again.",
    };
  }

  return { ok: true };
}
