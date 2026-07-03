import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ComponentKind } from "../../types";

export interface ModelProps {
  running: boolean;
  simulate: boolean;
}

const active = (p: ModelProps) => p.running && p.simulate;

const MET = { metalness: 0.6, roughness: 0.4 };
const PLASTIC = { metalness: 0.1, roughness: 0.7 };

/* ------------------------------------------------------------------ */
/* 6-axis articulated robot arm                                        */
/* ------------------------------------------------------------------ */
function RoboticArm(props: ModelProps) {
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const base = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!active(props)) return;
    const t = state.clock.elapsedTime;
    if (base.current) base.current.rotation.y = Math.sin(t * 0.5) * 0.9;
    if (shoulder.current) shoulder.current.rotation.z = -0.5 + Math.sin(t * 0.8) * 0.35;
    if (elbow.current) elbow.current.rotation.z = 0.9 + Math.sin(t * 0.8 + 1) * 0.5;
  });

  return (
    <group>
      {/* bolt-down base plate */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.6, 0.12, 24]} />
        <meshStandardMaterial color="#2a2d34" {...MET} />
      </mesh>
      <group ref={base} position={[0, 0.12, 0]}>
        {/* rotating waist */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.42, 0.55, 24]} />
          <meshStandardMaterial color="#f4a02a" {...PLASTIC} />
        </mesh>
        <group ref={shoulder} position={[0, 0.55, 0]}>
          {/* upper arm */}
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.26, 1.15, 0.3]} />
            <meshStandardMaterial color="#f4a02a" {...PLASTIC} />
          </mesh>
          <group ref={elbow} position={[0, 1.1, 0]}>
            {/* forearm */}
            <mesh position={[0.5, 0, 0]} castShadow>
              <boxGeometry args={[1.0, 0.22, 0.24]} />
              <meshStandardMaterial color="#1f2229" {...MET} />
            </mesh>
            {/* wrist + gripper */}
            <mesh position={[1.0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 0.28, 16]} />
              <meshStandardMaterial color="#9aa0aa" {...MET} />
            </mesh>
            <mesh position={[1.18, 0, 0]} castShadow>
              <boxGeometry args={[0.12, 0.26, 0.1]} />
              <meshStandardMaterial color="#3a3f47" {...MET} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Belt conveyor with travelling packages                              */
/* ------------------------------------------------------------------ */
function Conveyor(props: ModelProps) {
  const boxesRef = useRef<THREE.Group>(null);
  const L = 4;

  useFrame((_, delta) => {
    if (!active(props) || !boxesRef.current) return;
    for (const child of boxesRef.current.children) {
      child.position.x += delta * 0.8;
      if (child.position.x > L / 2) child.position.x = -L / 2;
    }
  });

  const legs = [-L / 2 + 0.3, L / 2 - 0.3];
  return (
    <group>
      {/* belt surface */}
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[L, 0.08, 0.9]} />
        <meshStandardMaterial color="#22252b" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* side rails */}
      {[-0.5, 0.5].map((z) => (
        <mesh key={z} position={[0, 0.78, z]} castShadow>
          <boxGeometry args={[L, 0.12, 0.05]} />
          <meshStandardMaterial color="#4aa3df" {...MET} />
        </mesh>
      ))}
      {/* frame + legs */}
      {legs.map((x) =>
        [-0.4, 0.4].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.35, z]} castShadow>
            <boxGeometry args={[0.1, 0.7, 0.1]} />
            <meshStandardMaterial color="#3a3f47" {...MET} />
          </mesh>
        )),
      )}
      {/* travelling packages */}
      <group ref={boxesRef}>
        {[-1.4, -0.2, 1.0].map((x, i) => (
          <mesh key={i} position={[x, 0.86, 0]} castShadow>
            <boxGeometry args={[0.4, 0.28, 0.4]} />
            <meshStandardMaterial color="#c8894a" {...PLASTIC} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Enclosed CNC machining center                                       */
/* ------------------------------------------------------------------ */
function Cnc(_props: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.0, 1.8]} />
        <meshStandardMaterial color="#8b93a7" {...MET} />
      </mesh>
      {/* upper enclosure with window */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[2.2, 0.9, 1.8]} />
        <meshStandardMaterial color="#6d7686" {...MET} />
      </mesh>
      <mesh position={[0, 1.45, 0.91]}>
        <boxGeometry args={[1.5, 0.6, 0.02]} />
        <meshStandardMaterial color="#0d1b2a" transparent opacity={0.7} metalness={0.2} roughness={0.1} />
      </mesh>
      {/* control pendant */}
      <mesh position={[1.15, 1.2, 0.5]} rotation={[0, -0.4, 0]} castShadow>
        <boxGeometry args={[0.05, 0.4, 0.3]} />
        <meshStandardMaterial color="#111418" />
      </mesh>
      {/* status beacon */}
      <mesh position={[0.9, 2.05, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.24, 12]} />
        <meshStandardMaterial color="#39c07f" emissive="#39c07f" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* AGV / autonomous mobile robot                                       */
/* ------------------------------------------------------------------ */
function Agv(_props: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.32, 0.9]} />
        <meshStandardMaterial color="#e8c33c" {...PLASTIC} />
      </mesh>
      {/* deck plate */}
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[1.3, 0.06, 0.8]} />
        <meshStandardMaterial color="#2a2d34" {...MET} />
      </mesh>
      {/* wheels */}
      {[
        [-0.55, -0.42],
        [0.55, -0.42],
        [-0.55, 0.42],
        [0.55, 0.42],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.14, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 16]} />
          <meshStandardMaterial color="#111418" />
        </mesh>
      ))}
      {/* nav lidar */}
      <mesh position={[0.6, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 12]} />
        <meshStandardMaterial color="#39c07f" emissive="#39c07f" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Pallet storage rack                                                 */
/* ------------------------------------------------------------------ */
function Rack(_props: ModelProps) {
  const W = 2.6;
  const D = 1.1;
  const H = 2.6;
  const uprights: [number, number][] = [
    [-W / 2, -D / 2],
    [W / 2, -D / 2],
    [-W / 2, D / 2],
    [W / 2, D / 2],
  ];
  return (
    <group>
      {uprights.map(([x, z], i) => (
        <mesh key={i} position={[x, H / 2, z]} castShadow>
          <boxGeometry args={[0.1, H, 0.1]} />
          <meshStandardMaterial color="#d1721f" {...MET} />
        </mesh>
      ))}
      {[0.7, 1.6, 2.4].map((y) =>
        [-D / 2, D / 2].map((z) => (
          <mesh key={`${y}-${z}`} position={[0, y, z]} castShadow>
            <boxGeometry args={[W, 0.08, 0.1]} />
            <meshStandardMaterial color="#b85e12" {...MET} />
          </mesh>
        )),
      )}
      {/* stored pallets/boxes */}
      {[0.85, 1.75].map((y, r) =>
        [-0.7, 0.7].map((x, c) => (
          <mesh key={`${r}-${c}`} position={[x, y, 0]} castShadow>
            <boxGeometry args={[0.9, 0.5, 0.9]} />
            <meshStandardMaterial color={c % 2 ? "#c8894a" : "#a9713d"} {...PLASTIC} />
          </mesh>
        )),
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Safety fence panel                                                  */
/* ------------------------------------------------------------------ */
function Fence(_props: ModelProps) {
  const W = 2;
  const H = 1.6;
  return (
    <group>
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, H / 2, 0]} castShadow>
          <boxGeometry args={[0.08, H, 0.08]} />
          <meshStandardMaterial color="#f7d13b" {...MET} />
        </mesh>
      ))}
      {/* wire mesh represented as a semi-transparent grid plane */}
      <mesh position={[0, H / 2, 0]}>
        <planeGeometry args={[W - 0.1, H - 0.1]} />
        <meshStandardMaterial color="#9aa0aa" wireframe transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, H - 0.1, 0]}>
        <boxGeometry args={[W, 0.06, 0.06]} />
        <meshStandardMaterial color="#f7d13b" {...MET} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* PLC control cabinet                                                 */
/* ------------------------------------------------------------------ */
function ControlPanel(_props: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 1.8, 0.6]} />
        <meshStandardMaterial color="#5b6472" {...MET} />
      </mesh>
      {/* HMI screen */}
      <mesh position={[0, 1.3, 0.31]}>
        <boxGeometry args={[0.4, 0.3, 0.02]} />
        <meshStandardMaterial color="#123a5c" emissive="#1c5b8f" emissiveIntensity={0.4} />
      </mesh>
      {/* buttons */}
      {["#e04b4b", "#39c07f", "#f7d13b"].map((c, i) => (
        <mesh key={c} position={[-0.2 + i * 0.2, 0.95, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 16]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Vision inspection sensor on a stand                                 */
/* ------------------------------------------------------------------ */
function Sensor(props: ModelProps) {
  const head = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!active(props) || !head.current) return;
    head.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.5;
  });
  return (
    <group>
      {/* pole */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 1.8, 12]} />
        <meshStandardMaterial color="#3a3f47" {...MET} />
      </mesh>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.06, 20]} />
        <meshStandardMaterial color="#2a2d34" {...MET} />
      </mesh>
      <group ref={head} position={[0, 1.75, 0]}>
        <mesh position={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.2, 0.24]} />
          <meshStandardMaterial color="#39c07f" {...PLASTIC} />
        </mesh>
        {/* lens */}
        <mesh position={[0.36, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.12, 16]} />
          <meshStandardMaterial color="#0d1b2a" metalness={0.3} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Palletizing station (pallet + stacked boxes)                        */
/* ------------------------------------------------------------------ */
function Palletizer(_props: ModelProps) {
  return (
    <group>
      {/* wooden pallet */}
      {[-0.45, 0, 0.45].map((z) => (
        <mesh key={z} position={[0, 0.06, z]} castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.12, 0.18]} />
          <meshStandardMaterial color="#b07a4f" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 0.14, 0]} castShadow>
        <boxGeometry args={[1.2, 0.04, 1.1]} />
        <meshStandardMaterial color="#c58e5f" roughness={0.9} />
      </mesh>
      {/* stacked cartons */}
      {[0, 1].map((layer) =>
        [-0.28, 0.28].map((x) =>
          [-0.28, 0.28].map((z) => (
            <mesh key={`${layer}-${x}-${z}`} position={[x, 0.42 + layer * 0.44, z]} castShadow>
              <boxGeometry args={[0.5, 0.4, 0.5]} />
              <meshStandardMaterial color={layer ? "#d9a26a" : "#c8894a"} roughness={0.85} />
            </mesh>
          )),
        ),
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Assembly work cell / bench                                          */
/* ------------------------------------------------------------------ */
function WorkTable(_props: ModelProps) {
  const W = 2;
  const D = 1.1;
  return (
    <group>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, 0.08, D]} />
        <meshStandardMaterial color="#9aa7b4" {...MET} />
      </mesh>
      {[
        [-W / 2 + 0.15, -D / 2 + 0.15],
        [W / 2 - 0.15, -D / 2 + 0.15],
        [-W / 2 + 0.15, D / 2 - 0.15],
        [W / 2 - 0.15, D / 2 - 0.15],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.4, z]} castShadow>
          <boxGeometry args={[0.08, 0.8, 0.08]} />
          <meshStandardMaterial color="#3a3f47" {...MET} />
        </mesh>
      ))}
      {/* pegboard back */}
      <mesh position={[0, 1.35, -D / 2 + 0.05]} castShadow>
        <boxGeometry args={[W, 1.0, 0.05]} />
        <meshStandardMaterial color="#4a5563" {...PLASTIC} />
      </mesh>
      {/* toolbox on top */}
      <mesh position={[0.6, 0.98, 0]} castShadow>
        <boxGeometry args={[0.5, 0.24, 0.3]} />
        <meshStandardMaterial color="#e04b4b" {...PLASTIC} />
      </mesh>
    </group>
  );
}

const MODELS: Record<ComponentKind, (props: ModelProps) => JSX.Element> = {
  "robotic-arm": RoboticArm,
  conveyor: Conveyor,
  cnc: Cnc,
  agv: Agv,
  rack: Rack,
  fence: Fence,
  "control-panel": ControlPanel,
  sensor: Sensor,
  palletizer: Palletizer,
  worktable: WorkTable,
};

export function Model({ kind, ...props }: ModelProps & { kind: ComponentKind }) {
  const Component = MODELS[kind];
  return <Component {...props} />;
}
