"use client";

import { createShapeId, useEditor } from "tldraw";
import { ARCH_NODE_TYPE, ArchKind } from "./ArchNodeShapeUtil";

const ITEMS: { kind: ArchKind; label: string }[] = [
  { kind: "client", label: "Client" },
  { kind: "server", label: "Server" },
  { kind: "database", label: "Database" },
  { kind: "cache", label: "Cache" },
  { kind: "queue", label: "Queue" },
];

export default function Palette() {
  const editor = useEditor();

  const add = (kind: ArchKind, label: string) => {
    const center = editor.getViewportPageBounds().center;
    const id = createShapeId();
    editor.createShape({
      id,
      type: ARCH_NODE_TYPE,
      x: center.x - 80,
      y: center.y - 40,
      props: { kind, label, h: kind === "database" ? 100 : 80 },
    });
    editor.select(id);
  };

  return (
    <div
      style={{
        position: "absolute",
        top: 12,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        gap: 8,
        zIndex: 1000,
      }}
    >
      {ITEMS.map(({ kind, label }) => (
        <button
          key={kind}
          onClick={() => add(kind, label)}
          style={{
            padding: "6px 12px",
            borderRadius: 8,
            border: "1px solid #d0d0d0",
            background: "#fff",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}