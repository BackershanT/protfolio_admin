"use client";

import { useState } from "react";
import type { ContactMessage } from "@/features/messages/domain/message";
import { Button } from "@/shared/components/ui/button";
import { Card, CardFooter } from "@/shared/components/ui/card";

export interface MessageCardProps {
  /** Contact message entity rendered inside the card. */
  message: ContactMessage;
  /** Toggles `isRead` status for this message. */
  onToggleRead: (id: string, nextIsRead: boolean) => Promise<void> | void;
  /** Deletes this message after inline confirmation. */
  onDelete: (id: string) => Promise<void> | void;
  /** Disables actions while an update or delete is in flight. */
  isBusy?: boolean;
}

function formatDateLabel(raw: string): string {
  if (!raw) {
    return "";
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return raw;
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  );
}

/**
 * Custom contact message card with unread status badge, sender email link,
 * expandable message text, read/unread toggle, and red delete icon action.
 */
export function MessageCard({
  message,
  onToggleRead,
  onDelete,
  isBusy = false,
}: MessageCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const dateLabel = formatDateLabel(message.createdAt);
  const isLong = message.message.length > 180;

  return (
    <Card
      padding="md"
      interactive
      className={`flex h-full flex-col justify-between ${
        !message.isRead ? "border-foreground/25" : ""
      }`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <h3 className="truncate text-base font-semibold tracking-tight text-foreground">
              {message.name}
            </h3>
            {message.email ? (
              <a
                href={`mailto:${message.email}`}
                className="block truncate text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:text-sm"
              >
                {message.email}
              </a>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {!message.isRead ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-destructive/25 bg-destructive/15 px-2.5 py-0.5 text-[11px] font-semibold text-destructive">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-destructive"
                />
                Unread
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                Read
              </span>
            )}
          </div>
        </div>

        <p
          className={`text-xs leading-relaxed text-muted-foreground sm:text-sm ${
            expanded ? "whitespace-pre-wrap" : "line-clamp-3"
          }`}
        >
          {message.message || "No message content."}
        </p>

        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {dateLabel ? <span>{dateLabel}</span> : <span />}
          {isLong ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          ) : null}
        </div>
      </div>

      <CardFooter className="mt-4 justify-between gap-2 pt-3">
        {confirmingDelete ? (
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              variant="tertiary"
              size="sm"
              disabled={isBusy}
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isBusy}
              onClick={() => void onDelete(message.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80"
            >
              Confirm delete
            </Button>
          </div>
        ) : (
          <>
            <Button
              variant="outlined"
              size="sm"
              disabled={isBusy}
              onClick={() => void onToggleRead(message.id, !message.isRead)}
            >
              {message.isRead ? "Mark unread" : "Mark as read"}
            </Button>

            <Button
              variant="outlined"
              size="sm"
              disabled={isBusy}
              aria-label="Delete"
              title="Delete"
              onClick={() => setConfirmingDelete(true)}
              className="w-9 border-destructive/30 bg-destructive/10 px-0 text-destructive hover:bg-destructive/20 hover:text-destructive sm:w-8"
            >
              <TrashIcon />
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
