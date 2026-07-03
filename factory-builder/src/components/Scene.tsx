import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { Grid, OrbitControls, ContactShadows, SoftShadows } from "@react-three/drei";
import * as THREE from "three";
import { useStore, snap } from "../store";
import PlacedItem from "./PlacedItem";
import ErrorBoundary from "./ErrorBoundary";

const FLOOR_HALF = 20;

/** True on phones / tablets / touch-first devices, where heavy shadows are costly. */
const IS_LOW_POWER =
  typeof window !== "undefined" &&
  (window.matchMedia?.("(pointer: coarse)").matches ||
    Math.min(window.innerWidth, window.innerHeight) < 700);

/** Detects whether the browser can actually create a WebGL context. */
function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function Room() {
  return (
    <group>
      {/* click / shadow catcher */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow name="floor">
        <planeGeometry args={[FLOOR_HALF * 2, FLOOR_HALF * 2]} />
        <meshStandardMaterial color="#c9cdd4" roughness={0.95} metalness={0} />
      </mesh>

      <Grid
        args={[FLOOR_HALF * 2, FLOOR_HALF * 2]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#9aa3b0"
        sectionSize={5}
        sectionThickness={1.1}
        sectionColor="#5b6472"
        fadeDistance={45}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
        position={[0, 0.005, 0]}
      />

      {/* low perimeter walls to read as a room */}
      {[
        { pos: [0, 1, -FLOOR_HALF] as const, size: [FLOOR_HALF * 2, 2, 0.2] as const },
        { pos: [0, 1, FLOOR_HALF] as const, size: [FLOOR_HALF * 2, 2, 0.2] as const },
        { pos: [-FLOOR_HALF, 1, 0] as const, size: [0.2, 2, FLOOR_HALF * 2] as const },
        { pos: [FLOOR_HALF, 1, 0] as const, size: [0.2, 2, FLOOR_HALF * 2] as const },
      ].map((w, i) => (
        <mesh key={i} position={w.pos as unknown as [number, number, number]}>
          <boxGeometry args={w.size as unknown as [number, number, number]} />
          <meshStandardMaterial color="#dfe3e8" transparent opacity={0.35} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function SceneContents() {
  const items = useStore((s) => s.items);
  const selectedId = useStore((s) => s.selectedId);
  const simulate = useStore((s) => s.simulate);
  const showLabels = useStore((s) => s.showLabels);
  const gridSnap = useStore((s) => s.gridSnap);
  const pendingKind = useStore((s) => s.pendingKind);

  const selectItem = useStore((s) => s.selectItem);
  const moveItem = useStore((s) => s.moveItem);
  const addItem = useStore((s) => s.addItem);
  const setPendingKind = useStore((s) => s.setPendingKind);
  const saveToStorage = useStore((s) => s.saveToStorage);

  const { camera, gl } = useThree();
  const orbit = useRef<any>(null);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const dragRef = useRef<{ id: string; offset: THREE.Vector3 } | null>(null);

  // Convert a client pointer position to a point on the ground plane (y = 0).
  const groundPointFromEvent = useMemo(
    () =>
      (clientX: number, clientY: number, target: THREE.Vector3) => {
        const rect = gl.domElement.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(ndc, camera);
        raycaster.ray.intersectPlane(plane, target);
      },
    [camera, gl, plane, raycaster],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const hit = new THREE.Vector3();
      groundPointFromEvent(e.clientX, e.clientY, hit);
      const nx = snap(hit.x - drag.offset.x, gridSnap);
      const nz = snap(hit.z - drag.offset.z, gridSnap);
      moveItem(drag.id, [
        THREE.MathUtils.clamp(nx, -FLOOR_HALF + 1, FLOOR_HALF - 1),
        0,
        THREE.MathUtils.clamp(nz, -FLOOR_HALF + 1, FLOOR_HALF - 1),
      ]);
    };
    const onUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        if (orbit.current) orbit.current.enabled = true;
        saveToStorage();
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [groundPointFromEvent, gridSnap, moveItem, saveToStorage]);

  const handleItemPointerDown = (id: string, e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    selectItem(id);
    const item = useStore.getState().items.find((it) => it.id === id);
    if (!item) return;
    const hit = new THREE.Vector3();
    groundPointFromEvent(e.clientX, e.clientY, hit);
    dragRef.current = {
      id,
      offset: new THREE.Vector3(hit.x - item.position[0], 0, hit.z - item.position[2]),
    };
    if (orbit.current) orbit.current.enabled = false;
  };

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (pendingKind) {
      const x = snap(e.point.x, gridSnap);
      const z = snap(e.point.z, gridSnap);
      addItem(pendingKind, [
        THREE.MathUtils.clamp(x, -FLOOR_HALF + 1, FLOOR_HALF - 1),
        0,
        THREE.MathUtils.clamp(z, -FLOOR_HALF + 1, FLOOR_HALF - 1),
      ]);
      setPendingKind(null);
      saveToStorage();
    } else {
      selectItem(null);
    }
  };

  return (
    <>
      <color attach="background" args={["#eef1f5"]} />
      <fog attach="fog" args={["#eef1f5", 30, 70]} />

      <hemisphereLight args={["#ffffff", "#8d93a1", 0.8]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[12, 18, 8]}
        intensity={1.1}
        castShadow={!IS_LOW_POWER}
        shadow-mapSize={IS_LOW_POWER ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
      />
      {/* SoftShadows swaps in a PCSS shader that some mobile GPUs reject
          (rendering the whole scene black), so only enable it on desktop. */}
      {!IS_LOW_POWER && <SoftShadows size={28} samples={12} />}

      {/* invisible plane over the floor to catch placement / deselect clicks */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onClick={handleFloorClick}
        visible={false}
      >
        <planeGeometry args={[FLOOR_HALF * 2, FLOOR_HALF * 2]} />
        <meshBasicMaterial />
      </mesh>

      <Room />

      <ContactShadows position={[0, 0.01, 0]} scale={FLOOR_HALF * 2} blur={2.2} opacity={0.35} far={12} />

      {items.map((item) => (
        <PlacedItem
          key={item.id}
          item={item}
          selected={item.id === selectedId}
          simulate={simulate}
          showLabel={showLabels}
          onPointerDown={handleItemPointerDown}
        />
      ))}

      <OrbitControls
        ref={orbit}
        makeDefault
        enableDamping
        dampingFactor={0.1}
        minDistance={4}
        maxDistance={45}
        maxPolarAngle={Math.PI / 2.15}
        target={[0, 0.5, 0]}
      />
    </>
  );
}

function WebGLUnavailable({ message }: { message?: string }) {
  return (
    <div className="canvas-fallback">
      <div className="canvas-fallback-card">
        <h2>3D view unavailable</h2>
        <p>
          This browser could not start WebGL, so the virtual room can&apos;t be drawn here.
          {message ? ` (${message})` : ""}
        </p>
        <p className="canvas-fallback-hint">
          Open <strong>http://localhost:5173</strong> in a desktop browser such as Chrome, Edge,
          Safari, or Firefox with hardware acceleration enabled.
        </p>
      </div>
    </div>
  );
}

export default function Scene() {
  const pendingKind = useStore((s) => s.pendingKind);

  if (!hasWebGL()) return <WebGLUnavailable />;

  return (
    <ErrorBoundary fallback={(error) => <WebGLUnavailable message={error.message} />}>
      <Canvas
        shadows={!IS_LOW_POWER}
        dpr={[1, IS_LOW_POWER ? 1.5 : 2]}
        camera={{ position: [10, 9, 12], fov: 45 }}
        className={pendingKind ? "canvas placing" : "canvas"}
        gl={{ antialias: !IS_LOW_POWER, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false }}
      >
        <SceneContents />
      </Canvas>
    </ErrorBoundary>
  );
}
