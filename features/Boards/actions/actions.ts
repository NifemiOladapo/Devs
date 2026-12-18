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
      return { ok: false, error: "You need to be signed in to create a board." };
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