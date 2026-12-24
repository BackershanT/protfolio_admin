"use client";

import { useState } from "react";
import {
  deleteMessageAction,
  toggleMessageReadAction,
} from "@/features/messages/application/message-actions";
import type { ContactMessage } from "@/features/messages/domain/message";
import { MessageCard } from "@/features/messages/presentation/message-card";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ErrorState } from "@/shared/components/ui/error-state";
import { Notification } from "@/shared/components/ui/notification";
import { SearchFilter } from "@/shared/components/ui/search-filter";

export interface MessagesWorkspaceProps {
  initialMessages: ContactMessage[];
  initialError?: string;
}

/**
 * Interactive contact inbox workspace with search, Unread/Read filtering,
 * responsive `MessageCard` grid, read-status toggling, and delete confirmation.
 */
export function MessagesWorkspace({
  initialMessages,
  initialError,
}: MessagesWorkspaceProps) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [searchQuery, setSearchQuery] = useState("");
  const [readFilter, setReadFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    id: number;
    variant: "success" | "error";
    title: string;
    description?: string;
  } | null>(null);

  const unreadCount = messages.filter((item) => !item.isRead).length;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMessages = messages.filter((item) => {
    if (readFilter === "unread" && item.isRead) {
      return false;
    }
    if (readFilter === "read" && !item.isRead) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.email.toLowerCase().includes(normalizedQuery) ||
      item.message.toLowerCase().includes(normalizedQuery)
    );
  });

  async function handleToggleRead(id: string, nextIsRead: boolean) {
    setBusyId(id);
    try {
      const result = await toggleMessageReadAction(id, nextIsRead);
      if (!result.ok || !result.message) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Update failed",
          description: result.error ?? "Could not update message status.",
        });
        return;
      }

      const updated = result.message;
      setMessages((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setNotice({
        id: Date.now(),
        variant: "success",
        title: updated.isRead ? "Marked as read" : "Marked as unread",
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Update failed",
        description: "Unable to update message right now.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      const result = await deleteMessageAction(id);
      if (!result.ok) {
        setNotice({
          id: Date.now(),
          variant: "error",
          title: "Delete failed",
          description: result.error ?? "Could not delete message.",
        });
        return;
      }

      setMessages((prev) => prev.filter((item) => item.id !== id));
      setNotice({
        id: Date.now(),
        variant: "success",
        title: "Message deleted",
      });
    } catch {
      setNotice({
        id: Date.now(),
        variant: "error",
        title: "Delete failed",
        description: "Unable to delete message right now.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || readFilter !== "all";

  return (
    <div className="flex flex-1 flex-col">
      {notice ? (
        <Notification
          key={notice.id}
          variant={notice.variant}
          title={notice.title}
          description={notice.description}
          onDismiss={() => setNotice(null)}
        />
      ) : null}

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <header className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Inbox
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Messages
            </h1>
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
              {messages.length}
            </span>
            {unreadCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-destructive/25 bg-destructive/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-destructive">
                {unreadCount} unread
              </span>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            Review, triage, and manage portfolio contact inquiries.
          </p>
        </header>

        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search messages by sender, email, or content..."
          searchLabel="Search messages"
          filters={[
            {
              id: "message-read-filter",
              label: "Filter by read status",
              value: readFilter,
              onChange: setReadFilter,
              options: [
                { label: "All messages", value: "all" },
                { label: "Unread", value: "unread" },
                { label: "Read", value: "read" },
              ],
            },
          ]}
          hasActiveFilters={hasActiveFilters}
          onReset={() => {
            setSearchQuery("");
            setReadFilter("all");
          }}
        />

        {initialError ? (
          <ErrorState
            size="md"
            title="Could not load messages"
            message={initialError}
          />
        ) : filteredMessages.length === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              size="md"
              title="No matching messages"
              description="Try adjusting your search query or clearing the status filter."
              action={
                <Button
                  variant="outlined"
                  size="md"
                  onClick={() => {
                    setSearchQuery("");
                    setReadFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              size="lg"
              title="No messages yet"
              description="Incoming contact form submissions from your portfolio will appear here."
            />
          )
        ) : (
          <section
            aria-label="Messages list"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5"
          >
            {filteredMessages.map((item, index) => (
              <MessageCard
                key={item.id || `message-${index}`}
                message={item}
                onToggleRead={handleToggleRead}
                onDelete={handleDelete}
                isBusy={busyId === item.id}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
