"use client";

import { useState, useTransition } from "react";
import type { BoardSummary } from "@/lib/mock-boards";
import BoardCard from "@/features/Boards/components/BoardCard";
import {
  createBoard as createBoardAction,
  renameBoard as renameBoardAction,
  deleteBoard as deleteBoardAction,
} from "@/features/Boards/actions/actions";

type Filter = "all" | "mine" | "shared";

type Props = { initialBoards: BoardSummary[] };

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "mine", label: "Mine" },
  { value: "shared", label: "Shared with me" },
];

export default function Dashboard({ initialBoards }: Props) {
  const [boards, setBoards] = useState<BoardSummary[]>(initialBoards);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, startCreating] = useTransition();

  const visible = boards.filter((b) => {
    if (filter === "mine" && b.role !== "OWNER") return false;
    if (filter === "shared" && b.role === "OWNER") return false;
    return b.title.toLowerCase().includes(query.trim().toLowerCase());
  });

  const createBoard = () => {
    setError(null);
    startCreating(async () => {
      try {
        const res = await createBoardAction();
        if (!res.ok) {
          setError(res.error);
          return;
        }
        setBoards((prev) => [res.data, ...prev]);
        setFilter("all");
        setQuery("");
        setEditingId(res.data.id); // jump straight into naming it
      } catch (err) {
        console.error(err);
        setError("Something went wrong. Check your connection and try again.");
      }
    });
  };

  const renameBoard = async (id: string, title: string) => {
    const previous = boards.find((b) => b.id === id);
    if (!previous) return;

    setError(null);
    setEditingId(null);
    // optimistic: show the new title immediately
    setBoards((prev) => prev.map((b) => (b.id === id ? { ...b, title } : b)));

    const rollback = (message: string) => {
      setBoards((prev) =>
        prev.map((b) =>
          b.id === id
            ? { ...b, title: previous.title, updatedAt: previous.updatedAt }
            : b,
        ),
      );
      setError(message);
    };

    try {
      const res = await renameBoardAction(id, title);
      if (!res.ok) {
        rollback(res.error);
        return;
      }
      // take the server's cleaned title and timestamp as the truth
      setBoards((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...res.data } : b)),
      );
    } catch (err) {
      console.error(err);
      rollback("Something went wrong. Check your connection and try again.");
    }
  };

  const deleteBoard = async (id: string) => {
    const index = boards.findIndex((b) => b.id === id);
    if (index === -1) return;
    const removed = boards[index];

    setError(null);
    // optimistic: remove the card immediately
    setBoards((prev) => prev.filter((b) => b.id !== id));

    const rollback = (message: string) => {
      // put it back where it was, unless it's somehow already there
      setBoards((prev) => {
        if (prev.some((b) => b.id === id)) return prev;
        const next = [...prev];
        next.splice(Math.min(index, next.length), 0, removed);
        return next;
      });
      setError(message);
    };

    try {
      const res = await deleteBoardAction(id);
      if (!res.ok) rollback(res.error);
    } catch (err) {
      console.error(err);
      rollback("Something went wrong. Check your connection and try again.");
    }
  };

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Boards
        </h1>
        <button
          onClick={createBoard}
          disabled={isCreating}
          className="rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          + New board
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-md border border-red-600/30 bg-red-600/10 px-3 py-2 text-sm text-red-600"
        >
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f.value
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search boards"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary sm:w-64"
        />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-sm font-medium text-foreground">No boards found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different search, or create a new board.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              isEditing={editingId === board.id}
              onStartRename={setEditingId}
              onRename={renameBoard}
              onCancelRename={() => setEditingId(null)}
              onDelete={deleteBoard}
            />
          ))}
        </div>
      )}
    </section>
  );
}
