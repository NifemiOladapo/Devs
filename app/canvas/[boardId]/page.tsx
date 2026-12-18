import { Suspense } from "react";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getBoardAccess } from "@/lib/board-access";
import Canvas from "@/features/canvas/components/Canvas";
import { BOARDS_BUCKET, supabaseAdmin } from "@/lib/supabase-admin";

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

  let snapshotUrl: string | null = null;
  let signFailed = false;

  // stateKey is null until the first save, so a new board has nothing to load
  if (access.stateKey) {
    const { data, error } = await supabaseAdmin.storage
      .from(BOARDS_BUCKET)
      .createSignedUrl(access.stateKey, 60);

    if (error || !data) {
      console.error("Failed to sign snapshot URL:", error);
      signFailed = true;
    } else {
      snapshotUrl = data.signedUrl;
    }
  }

  return (
    <Canvas
      boardId={boardId}
      role={access.role}
      snapshotUrl={snapshotUrl}
      signFailed={signFailed}
    />
  );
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
