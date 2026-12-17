export type BoardRole = "OWNER" | "EDITOR" | "VIEWER";

export type BoardSummary = {
  id: string;
  title: string;
  role: BoardRole; 
  updatedAt: string;
  coverUrl: string | null;
};
