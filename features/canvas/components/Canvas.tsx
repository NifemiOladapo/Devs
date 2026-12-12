"use client";

import { Tldraw } from "tldraw";
import Palette from "./Palette";
import { ArchNodeShapeUtil } from "./ArchNodeShapeUtil";
import "tldraw/tldraw.css";

const Canvas = () => {
  const shapeUtils = [ArchNodeShapeUtil];

  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <Tldraw shapeUtils={shapeUtils}>
        <Palette />
      </Tldraw>
    </div>
  );
};

export default Canvas;
