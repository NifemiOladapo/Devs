"use client";

import { useState } from "react";
import { Tldraw, loadSnapshot, type Editor } from "tldraw";
import Palette from "./Palette";
import { ArchNodeShapeUtil } from "./ArchNodeShapeUtil";
import type { BoardRole } from "@/lib/mock-boards";
import "tldraw/tldraw.css";

const shapeUtils = [ArchNodeShapeUtil];

type Props = {
  boardId: string;
  role: BoardRole;
  snapshotUrl: string | null;
  signFailed: boolean;
};

const LOAD_ERROR = "Couldn't load this board. Reload to try again.";

const Canvas = ({ role, snapshotUrl, signFailed }: Props) => {
  const [loadError, setLoadError] = useState<string | null>(
    signFailed ? LOAD_ERROR : null
  );

  const handleMount = (editor: Editor) => {
    const canEdit = role !== "VIEWER";

    // Never let the user edit a board whose saved state failed to load,
    // or a later save could overwrite the real data with an empty canvas.
    if (signFailed) {
      editor.updateInstanceState({ isReadonly: true });
      return;
    }

    // New board: nothing saved yet, so nothing to load
    if (!snapshotUrl) {
      editor.updateInstanceState({ isReadonly: !canEdit });
      return;
    }

    // read-only while the snapshot loads, so nothing drawn gets wiped
    editor.updateInstanceState({ isReadonly: true });

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(snapshotUrl);
        if (!res.ok) throw new Error(`Snapshot fetch failed: ${res.status}`);
        const snapshot = await res.json();
        if (cancelled) return;
        loadSnapshot(editor.store, snapshot);
        editor.updateInstanceState({ isReadonly: !canEdit });
      } catch (err) {
        console.error(err);
        if (!cancelled) setLoadError(LOAD_ERROR);
        // stays read-only on failure
      }
    })();

    return () => {
      cancelled = true;
    };
  };

  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <Tldraw shapeUtils={shapeUtils} onMount={handleMount}>
        <Palette />
      </Tldraw>

      {loadError && (
        <div
          role="alert"
          className="fixed left-1/2 top-4 z-500 -translate-x-1/2 rounded-md border border-red-600/30 bg-surface px-3 py-2 text-sm text-red-600 shadow-md"
        >
          {loadError}
        </div>
      )}
    </div>
  );
};

export default Canvas;