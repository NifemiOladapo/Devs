import { Suspense } from "react";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getBoardAccess } from "@/lib/board-access";
import Canvas from "@/features/canvas/components/Canvas";

async function CanvasGate({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  const { boardId } = await params;
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const access = await getBoardAccess(boardId, userId);
  if (!access) notFound();

  return <Canvas />;
}

export default function CanvasPage({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <CanvasGate params={params} />
    </Suspense>
  );
}
