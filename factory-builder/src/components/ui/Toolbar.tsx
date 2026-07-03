import { useRef } from "react";
import { useStore } from "../../store";
import type { PlacedItem } from "../../types";

export default function Toolbar() {
  const items = useStore((s) => s.items);
  const gridSnap = useStore((s) => s.gridSnap);
  const showLabels = useStore((s) => s.showLabels);
  const simulate = useStore((s) => s.simulate);
  const toggleGridSnap = useStore((s) => s.toggleGridSnap);
  const toggleLabels = useStore((s) => s.toggleLabels);
  const toggleSimulate = useStore((s) => s.toggleSimulate);
  const clearAll = useStore((s) => s.clearAll);
  const loadLayout = useStore((s) => s.loadLayout);
  const saveToStorage = useStore((s) => s.saveToStorage);

  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "factory-layout.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlacedItem[];
        if (Array.isArray(parsed)) {
          loadLayout(parsed);
          saveToStorage();
        }
      } catch {
        alert("That file is not a valid factory layout.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <header className="toolbar">
      <div className="brand">
        <span className="logo">⬢</span>
        <div>
          <h1>Factory Builder</h1>
          <span className="tagline">Virtual robotics room · {items.length} components</span>
        </div>
      </div>

      <div className="toolbar-controls">
        <button className={`toggle ${simulate ? "on" : ""}`} onClick={toggleSimulate}>
          {simulate ? "▶ Simulating" : "⏸ Paused"}
        </button>
        <button className={`toggle ${gridSnap ? "on" : ""}`} onClick={toggleGridSnap}>
          Snap to grid
        </button>
        <button className={`toggle ${showLabels ? "on" : ""}`} onClick={toggleLabels}>
          Labels
        </button>

        <span className="divider" />

        <button className="ghost" onClick={handleExport} disabled={items.length === 0}>
          Export
        </button>
        <button className="ghost" onClick={() => fileRef.current?.click()}>
          Import
        </button>
        <button
          className="danger"
          onClick={() => {
            if (items.length && confirm("Clear the entire layout?")) {
              clearAll();
              saveToStorage();
            }
          }}
          disabled={items.length === 0}
        >
          Clear
        </button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={handleImport} />
      </div>
    </header>
  );
}
