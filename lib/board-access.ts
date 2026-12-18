import { prisma } from "@/lib/prisma";
import type { BoardRole } from "@/lib/mock-boards";

export type BoardAccess = { role: BoardRole; stateKey: string | null };

export async function getBoardAccess(
  boardId: string,
  userId: string,
): Promise<BoardAccess | null> {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: {
      ownerId: true,
      stateKey: true,
      members: { where: { userId }, select: { role: true } },
    },
  });

  if (!board) return null;
  if (board.ownerId === userId) {
    return { role: "OWNER", stateKey: board.stateKey };
  }

  const membership = board.members[0];
  if (!membership) return null;
  return { role: membership.role, stateKey: board.stateKey };
}
