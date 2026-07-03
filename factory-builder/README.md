# Factory Builder — Virtual Robotics Room

A 3D virtual room where you drop in **real-life industrial robotics components** and arrange
them into a working factory automation line. Pick parts from the library, place them on the
floor, rotate and connect them, and watch machines animate as a live simulation.

Built with **React + TypeScript + Vite**, rendered with **three.js** via
[`@react-three/fiber`](https://docs.pmnd.rs/react-three-fiber) and
[`@react-three/drei`](https://github.com/pmndrs/drei). State is managed with
[`zustand`](https://github.com/pmndrs/zustand).

![Factory Builder screenshot](../images/factory-builder-demo.png)

## Component library

Each component is modelled on real factory-automation equipment:

| Category | Component | Real-life equivalent |
| --- | --- | --- |
| Robots | 6-Axis Robotic Arm | Articulated manipulator (FANUC / KUKA / ABB) — animated joint sweep |
| Material Handling | Belt Conveyor | Motorised belt with travelling packages |
| Material Handling | AGV / Mobile Robot | Autonomous guided vehicle |
| Material Handling | Pallet Storage Rack | Multi-level ASRS racking |
| Material Handling | Palletizing Station | Pallet + stacked cartons |
| Machining | CNC Machining Center | Enclosed 3-axis mill |
| Control & Sensing | PLC Control Cabinet | Electrical control cabinet + HMI |
| Control & Sensing | Vision Inspection Sensor | Machine-vision camera on a stand — scans |
| Cells & Safety | Safety Fence | Guarding panel |
| Cells & Safety | Assembly Work Cell | Operator workbench |

## Getting started

```bash
cd factory-builder
npm install
npm run dev      # start the dev server (http://localhost:5173)
```

Other scripts:

```bash
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run lint     # type-check only
```

## How to use it

1. **Pick a component** from the library on the left. The button highlights (armed).
2. **Click the floor** to drop it where you clicked.
3. **Click a component** to select it — a ring appears and the Inspector opens.
4. **Drag** a selected component across the floor to reposition it.
5. **Orbit** the camera by dragging empty space; **scroll** to zoom.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Q` / `E` | Rotate the selected component |
| `D` | Duplicate the selected component |
| `Del` / `Backspace` | Remove the selected component |
| `Esc` | Cancel placement / deselect |

### Toolbar

- **Simulating / Paused** — start or stop machine animations (arm motion, conveyor flow, sensor scan).
- **Snap to grid** — snap placement and dragging to 1-unit grid lines.
- **Labels** — show/hide floating name labels.
- **Export / Import** — save the layout to a JSON file or load one back.
- **Clear** — remove everything.

Layouts are also **auto-saved to your browser** (`localStorage`), so your factory is still
there when you come back.

## Project structure

```
src/
  types.ts                 # component catalog (the real-life parts)
  store.ts                 # zustand state: items, selection, placement, persistence
  App.tsx                  # layout shell + keyboard shortcuts
  components/
    Scene.tsx              # canvas, room, lighting, camera, placement & drag logic
    PlacedItem.tsx         # a placed component: model + selection ring + label
    catalog/Models.tsx     # procedural 3D models for every component
    ui/Palette.tsx         # component library
    ui/PropertyPanel.tsx   # inspector for the selected component
    ui/Toolbar.tsx         # global controls + import/export
```

All models are generated procedurally from three.js primitives, so there are **no external
asset downloads** — the app runs fully offline.
