export type ComponentKind =
  | "robotic-arm"
  | "conveyor"
  | "cnc"
  | "agv"
  | "rack"
  | "fence"
  | "control-panel"
  | "sensor"
  | "palletizer"
  | "worktable";

export type Category = "Robots" | "Material Handling" | "Machining" | "Cells & Safety" | "Control & Sensing";

export interface CatalogEntry {
  kind: ComponentKind;
  label: string;
  category: Category;
  /** Short blurb describing the real-life equipment this represents. */
  description: string;
  /** Footprint on the floor in world units (metres). Used for the ground shadow / hint. */
  footprint: [number, number];
  /** Accent colour used in the palette swatch. */
  accent: string;
  /** Whether this component has an idle animation (conveyor belt, arm sweep, etc.). */
  animated: boolean;
}

/** A single component instance that the user has placed in the room. */
export interface PlacedItem {
  id: string;
  kind: ComponentKind;
  /** Position on the floor: [x, z]. Y is derived per-component so items rest on the floor. */
  position: [number, number, number];
  /** Rotation about the Y axis, in radians. */
  rotationY: number;
  /** User-editable label shown in the property panel. */
  name: string;
  /** Per-instance running toggle for animated machines. */
  running: boolean;
}

export const CATALOG: CatalogEntry[] = [
  {
    kind: "robotic-arm",
    label: "6-Axis Robotic Arm",
    category: "Robots",
    description:
      "Articulated industrial manipulator (FANUC / KUKA / ABB style) for welding, pick-and-place and assembly.",
    footprint: [1.2, 1.2],
    accent: "#f4a02a",
    animated: true,
  },
  {
    kind: "conveyor",
    label: "Belt Conveyor",
    category: "Material Handling",
    description: "Motorised belt conveyor that transports parts and totes between stations.",
    footprint: [4, 1.2],
    accent: "#4aa3df",
    animated: true,
  },
  {
    kind: "cnc",
    label: "CNC Machining Center",
    category: "Machining",
    description: "Enclosed 3-axis CNC mill for cutting, drilling and finishing metal parts.",
    footprint: [2.4, 2],
    accent: "#8b93a7",
    animated: false,
  },
  {
    kind: "agv",
    label: "AGV / Mobile Robot",
    category: "Material Handling",
    description: "Autonomous guided vehicle that ferries pallets around the plant floor.",
    footprint: [1.6, 1],
    accent: "#e8c33c",
    animated: false,
  },
  {
    kind: "rack",
    label: "Pallet Storage Rack",
    category: "Material Handling",
    description: "Multi-level ASRS pallet racking for buffered inventory storage.",
    footprint: [2.8, 1.2],
    accent: "#d1721f",
    animated: false,
  },
  {
    kind: "fence",
    label: "Safety Fence",
    category: "Cells & Safety",
    description: "Guarding panel that fences off hazardous robot cells per safety standards.",
    footprint: [2, 0.2],
    accent: "#f7d13b",
    animated: false,
  },
  {
    kind: "control-panel",
    label: "PLC Control Cabinet",
    category: "Control & Sensing",
    description: "Electrical control cabinet housing the PLC, drives and HMI for a cell.",
    footprint: [1, 0.8],
    accent: "#5b6472",
    animated: false,
  },
  {
    kind: "sensor",
    label: "Vision Inspection Sensor",
    category: "Control & Sensing",
    description: "Machine-vision camera on a stand for quality inspection and part detection.",
    footprint: [0.6, 0.6],
    accent: "#39c07f",
    animated: true,
  },
  {
    kind: "palletizer",
    label: "Palletizing Station",
    category: "Material Handling",
    description: "Load position where finished goods are stacked onto a shipping pallet.",
    footprint: [1.4, 1.4],
    accent: "#b07a4f",
    animated: false,
  },
  {
    kind: "worktable",
    label: "Assembly Work Cell",
    category: "Cells & Safety",
    description: "Operator workbench for manual assembly and human-robot collaboration.",
    footprint: [2, 1.2],
    accent: "#9aa7b4",
    animated: false,
  },
];

export const CATALOG_BY_KIND: Record<ComponentKind, CatalogEntry> = CATALOG.reduce(
  (acc, entry) => {
    acc[entry.kind] = entry;
    return acc;
  },
  {} as Record<ComponentKind, CatalogEntry>,
);
