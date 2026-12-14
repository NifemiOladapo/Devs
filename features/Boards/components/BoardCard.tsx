"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { BoardSummary } from "@/lib/mock-boards";

type Props = {
  board: BoardSummary;
  isEditing: boolean;
  onStartRename: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onCancelRename: () => void;
  onDelete: (id: string) => void;
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

export default function BoardCard({
  board,
  isEditing,
  onStartRename,
  onRename,
  onCancelRename,
  onDelete,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const cancelled = useRef(false);
  const isOwner = board.role === "OWNER";
  const href = `/canvas/${board.id}`;

  const closeMenu = () => {
    setMenuOpen(false);
    setConfirming(false);
  };

  const commit = (value: string) => {
    if (cancelled.current) return;
    const title = value.trim();
    if (title && title !== board.title) onRename(board.id, title);
    else onCancelRename();
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-surface transition-shadow hover:shadow-md">
      <Link href={href} className="block">
        <div className="flex h-36 items-center justify-center bg-muted">
          {board.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={board.coverUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-3xl font-semibold text-muted-foreground/40">
              {board.title.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
      </Link>

      <div className="flex items-start justify-between gap-2 p-3">
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <input
              autoFocus
              defaultValue={board.title}
              maxLength={80}
              onFocus={(e) => {
                cancelled.current = false;
                e.currentTarget.select();
              }}
              onBlur={(e) => commit(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  cancelled.current = true;
                  onCancelRename();
                }
              }}
              className="w-full rounded border border-primary bg-background px-1.5 py-0.5 text-sm font-medium text-foreground outline-none"
            />
          ) : (
            <Link
              href={href}
              className="block truncate text-sm font-medium text-foreground hover:underline"
            >
              {board.title}
            </Link>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            Edited {formatDate(board.updatedAt)}
          </p>
        </div>

        {!isOwner && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {board.role === "EDITOR" ? "Editor" : "Viewer"}
          </span>
        )}
      </div>

      {isOwner && !isEditing && (
        <button
          aria-label="Board options"
          onClick={() => setMenuOpen(true)}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md bg-surface/90 text-foreground opacity-0 shadow-sm transition-opacity hover:bg-surface focus:opacity-100 group-hover:opacity-100"
        >
          ⋯
        </button>
      )}

      {menuOpen && (
        <>
          <button
            aria-label="Close menu"
            onClick={closeMenu}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-2 top-11 z-20 w-44 rounded-lg border border-border bg-surface p-1 shadow-lg">
            {confirming ? (
              <div className="p-2">
                <p className="mb-2 text-xs text-muted-foreground">
                  Delete this board?
                </p>
                <div className="flex gap-1">
                  <button
                    onClick={closeMenu}
                    className="flex-1 rounded-md px-2 py-1 text-sm hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => onDelete(board.id)}
                    className="flex-1 rounded-md bg-red-600 px-2 py-1 text-sm font-medium text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={() => {
                    closeMenu();
                    onStartRename(board.id);
                  }}
                  className="w-full rounded-md px-2 py-1.5 text-left text-sm text-foreground hover:bg-muted"
                >
                  Rename
                </button>
                <button
                  onClick={() => setConfirming(true)}
                  className="w-full rounded-md px-2 py-1.5 text-left text-sm text-red-600 hover:bg-muted"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
