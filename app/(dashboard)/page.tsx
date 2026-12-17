import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import Dashboard from "@/components/Dashboard";
import type { BoardSummary } from "@/lib/mock-boards";
import DashboardSkeleton from "@/features/Boards/components/DashboardSkeleton";

async function BoardsLoader() {
  const { userId } = await auth();
  if (!userId) return <Dashboard initialBoards={[]} />;
  await new Promise((resolve) => setTimeout(resolve, 5000)); // simulate network latency
  const rows = await prisma.board.findMany({
    where: {
      OR: [{ ownerId: userId }, { members: { some: { userId } } }],
    },
    include: { members: { where: { userId } } },
    orderBy: { updatedAt: "desc" },
  });

  const boards: BoardSummary[] = rows.map((b) => ({
    id: b.id,
    title: b.title,
    role: b.ownerId === userId ? "OWNER" : (b.members[0]?.role ?? "VIEWER"),
    updatedAt: b.updatedAt.toISOString(),
    coverUrl: null,
  }));

  return <Dashboard initialBoards={boards} />;
}

export default function App() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <BoardsLoader />
      </Suspense>
    </main>
  );
}
