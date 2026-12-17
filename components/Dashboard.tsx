"use client";

import { useState } from "react";
import { type BoardSummary } from "@/lib/mock-boards";
import BoardCard from "@/features/Boards/components/BoardCard";

type Filter = "all" | "mine" | "shared";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "mine", label: "Mine" },
  { value: "shared", label: "Shared with me" },
];

type Props = { initialBoards: BoardSummary[] };

export default function Dashboard({ initialBoards }: Props) {
  const [boards, setBoards] = useState<BoardSummary[]>(initialBoards);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const visible = boards.filter((b) => {
    if (filter === "mine" && b.role !== "OWNER") return false;
    if (filter === "shared" && b.role === "OWNER") return false;
    return b.title.toLowerCase().includes(query.trim().toLowerCase());
  });

  const createBoard = () => {
    const board: BoardSummary = {
      id: crypto.randomUUID(),
      title: "Untitled board",
      role: "OWNER",
      updatedAt: new Date().toISOString(),
      coverUrl: null,
    };
    setBoards((prev) => [board, ...prev]);
    setFilter("all");
    setQuery("");
    setEditingId(board.id); // jump straight into naming it
  };

  const renameBoard = (id: string, title: string) => {
    setBoards((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, title, updatedAt: new Date().toISOString() } : b,
      ),
    );
    setEditingId(null);
  };

  const deleteBoard = (id: string) => {
    setBoards((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Boards
        </h1>
        <button
          onClick={createBoard}
          className="rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          + New board
        </button>
      </div>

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
