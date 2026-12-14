// Shape the dashboard needs per board. Your real fetch should return this
// (no canvas state, just metadata).
export type BoardRole = "OWNER" | "EDITOR" | "VIEWER";

export type BoardSummary = {
  id: string;
  title: string;
  role: BoardRole; // the current user's role on this board
  updatedAt: string; // ISO string
  coverUrl: string | null;
};

export const MOCK_BOARDS: BoardSummary[] = [
  { id: "b1", title: "URL shortener", role: "OWNER", updatedAt: "2026-12-14T09:30:00Z", coverUrl: null },
  { id: "b2", title: "Chat app architecture", role: "OWNER", updatedAt: "2026-12-13T18:05:00Z", coverUrl: null },
  { id: "b3", title: "Payments service", role: "EDITOR", updatedAt: "2026-12-12T11:20:00Z", coverUrl: null },
  { id: "b4", title: "Notification pipeline", role: "OWNER", updatedAt: "2026-12-10T15:45:00Z", coverUrl: null },
  { id: "b5", title: "DB replication layout", role: "VIEWER", updatedAt: "2026-12-08T08:10:00Z", coverUrl: null },
  { id: "b6", title: "Rate limiter", role: "EDITOR", updatedAt: "2026-12-03T20:00:00Z", coverUrl: null },
  { id: "b7", title: "Untitled board", role: "OWNER", updatedAt: "2026-11-28T13:15:00Z", coverUrl: null },
];