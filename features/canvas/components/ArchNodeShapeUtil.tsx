import {
  BaseBoxShapeUtil,
  HTMLContainer,
  RecordProps,
  T,
  TLShape,
  stopEventPropagation,
} from "tldraw";

export const ARCH_NODE_TYPE = "arch-node";

export type ArchKind = "client" | "server" | "database" | "cache" | "queue";

declare module "tldraw" {
  export interface TLGlobalShapePropsMap {
    [ARCH_NODE_TYPE]: { w: number; h: number; kind: ArchKind; label: string };
  }
}

export type ArchNodeShape = TLShape<typeof ARCH_NODE_TYPE>;

const STYLES: Record<ArchKind, { fill: string; stroke: string; text: string }> =
  {
    client: { fill: "#f1f1f1", stroke: "#8a8a8a", text: "#333333" },
    server: { fill: "#eeedfe", stroke: "#534ab7", text: "#3c3489" },
    database: { fill: "#e1f5ee", stroke: "#0f6e56", text: "#085041" },
    cache: { fill: "#faece7", stroke: "#993c1d", text: "#712b13" },
    queue: { fill: "#faeeda", stroke: "#854f0b", text: "#633806" },
  };

export class ArchNodeShapeUtil extends BaseBoxShapeUtil<ArchNodeShape> {
  static override type = ARCH_NODE_TYPE;
  static override props: RecordProps<ArchNodeShape> = {
    w: T.number,
    h: T.number,
    kind: T.literalEnum("client", "server", "database", "cache", "queue"),
    label: T.string,
  };

  getDefaultProps(): ArchNodeShape["props"] {
    return { w: 160, h: 80, kind: "server", label: "Service" };
  }

  override canEdit() {
    return true;
  }

  component(shape: ArchNodeShape) {
    const { w, h, kind, label } = shape.props;
    const s = STYLES[kind];
    const ry = 14;
    const rx = w / 2 - 1;
    const isEditing = this.editor.getEditingShapeId() === shape.id;

    return (
      <HTMLContainer style={{ width: w, height: h }}>
        <svg
          width={w}
          height={h}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          {kind === "database" ? (
            <>
              <path
                d={`M1 ${ry + 1} V${h - ry - 1} A${rx} ${ry} 0 0 0 ${w - 1} ${h - ry - 1} V${ry + 1}`}
                fill={s.fill}
                stroke={s.stroke}
                strokeWidth={2}
              />
              <ellipse
                cx={w / 2}
                cy={ry + 1}
                rx={rx}
                ry={ry}
                fill={s.fill}
                stroke={s.stroke}
                strokeWidth={2}
              />
            </>
          ) : (
            <rect
              x={1}
              y={1}
              width={w - 2}
              height={h - 2}
              rx={10}
              fill={s.fill}
              stroke={s.stroke}
              strokeWidth={2}
            />
          )}
        </svg>

        {isEditing ? (
          <input
            autoFocus
            value={label}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) =>
              this.editor.updateShape<ArchNodeShape>({
                id: shape.id,
                type: ARCH_NODE_TYPE,
                props: { label: e.target.value },
              })
            }
            onPointerDown={stopEventPropagation}
            onKeyDown={(e) => {
              if (e.key === "Enter") this.editor.setEditingShape(null);
              else if (e.key !== "Escape") e.stopPropagation();
            }}
            style={{
              position: "absolute",
              left: 12,
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              textAlign: "center",
              border: "none",
              outline: "none",
              borderRadius: 4,
              background: "rgba(255,255,255,0.7)",
              color: s.text,
              fontSize: 14,
              fontWeight: 500,
              pointerEvents: "all",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: s.text,
              fontSize: 14,
              fontWeight: 500,
              pointerEvents: "none",
            }}
          >
            {label}
          </div>
        )}
      </HTMLContainer>
    );
  }

  getIndicatorPath(shape: ArchNodeShape) {
    const path = new Path2D();
    path.rect(0, 0, shape.props.w, shape.props.h);
    return path;
  }
}
