import { type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { CATALOG_BY_KIND, type PlacedItem as PlacedItemData } from "../types";
import { Model } from "./catalog/Models";

interface Props {
  item: PlacedItemData;
  selected: boolean;
  simulate: boolean;
  showLabel: boolean;
  onPointerDown: (id: string, e: ThreeEvent<PointerEvent>) => void;
}

export default function PlacedItem({ item, selected, simulate, showLabel, onPointerDown }: Props) {
  const entry = CATALOG_BY_KIND[item.kind];
  const [fw, fd] = entry.footprint;
  const ringRadius = Math.max(fw, fd) * 0.62 + 0.2;

  return (
    <group
      position={item.position}
      rotation={[0, item.rotationY, 0]}
      onPointerDown={(e) => onPointerDown(item.id, e)}
    >
      <Model kind={item.kind} running={item.running} simulate={simulate} />

      {selected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ringRadius, ringRadius + 0.12, 48]} />
          <meshBasicMaterial color="#4aa3df" transparent opacity={0.9} />
        </mesh>
      )}

      {showLabel && (
        <Html position={[0, 0.02, 0]} center distanceFactor={14} style={{ pointerEvents: "none" }}>
          <div className={`item-label ${selected ? "is-selected" : ""}`}>{item.name}</div>
        </Html>
      )}
    </group>
  );
}
