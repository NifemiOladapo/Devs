"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import type { BoardSummary } from "@/lib/mock-boards";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function createBoard(): Promise<ActionResult<BoardSummary>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return {
        ok: false,
        error: "You need to be signed in to create a board.",
      };
    }

    const board = await prisma.board.create({
      data: { title: "Untitled board", ownerId: userId },
    });

    return {
      ok: true,
      data: {
        id: board.id,
        title: board.title,
        role: "OWNER",
        updatedAt: board.updatedAt.toISOString(),
        coverUrl: null,
      },
    };
  } catch (err) {
    console.error("createBoard failed:", err);
    return { ok: false, error: "Couldn't create the board. Please try again." };
  }
}

function isNotFound(err: unknown) {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2025"
  );
}

export async function renameBoard(
  id: string,
  title: string,
): Promise<ActionResult<{ title: string; updatedAt: string }>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return {
        ok: false,
        error: "You need to be signed in to rename a board.",
      };
    }

    const clean = title.trim();
    if (!clean || clean.length > 80) {
      return { ok: false, error: "Title must be between 1 and 80 characters." };
    }

    // ownerId in the where clause is the permission check: it only matches
    // if the caller owns the board, otherwise Prisma throws P2025.
    const board = await prisma.board.update({
      where: { id, ownerId: userId },
      data: { title: clean },
    });

    return {
      ok: true,
      data: { title: board.title, updatedAt: board.updatedAt.toISOString() },
    };
  } catch (err) {
    if (isNotFound(err)) {
      return {
        ok: false,
        error: "Board not found, or you don't have permission to rename it.",
      };
    }
    console.error("renameBoard failed:", err);
    return { ok: false, error: "Couldn't rename the board. Please try again." };
  }
}

export async function deleteBoard(id: string): Promise<ActionResult<null>> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return {
        ok: false,
        error: "You need to be signed in to delete a board.",
      };
    }

    // ownerId in the where clause is the permission check. It only matches
    // if the caller owns the board, otherwise Prisma throws P2025.
    // BoardMember rows go with it via onDelete: Cascade.
    await prisma.board.delete({ where: { id, ownerId: userId } });

    return { ok: true, data: null };
  } catch (err) {
    if (isNotFound(err)) {
      return {
        ok: false,
        error: "Board not found, or you don't have permission to delete it.",
      };
    }
    console.error("deleteBoard failed:", err);
    return { ok: false, error: "Couldn't delete the board. Please try again." };
  }
}
