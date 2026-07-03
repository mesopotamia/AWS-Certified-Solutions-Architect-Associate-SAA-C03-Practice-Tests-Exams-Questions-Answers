import { useEffect } from "react";
import Scene from "./components/Scene";
import Palette from "./components/ui/Palette";
import PropertyPanel from "./components/ui/PropertyPanel";
import Toolbar from "./components/ui/Toolbar";
import { useStore } from "./store";

export default function App() {
  const loadFromStorage = useStore((s) => s.loadFromStorage);
  const pendingKind = useStore((s) => s.pendingKind);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const s = useStore.getState();
      if (e.key === "Delete" || e.key === "Backspace") {
        if (s.selectedId) {
          s.removeItem(s.selectedId);
          s.saveToStorage();
        }
      } else if (e.key === "Escape") {
        s.setPendingKind(null);
        s.selectItem(null);
      } else if (e.key === "q" || e.key === "Q") {
        s.rotateSelected(-Math.PI / 8);
        s.saveToStorage();
      } else if (e.key === "e" || e.key === "E") {
        s.rotateSelected(Math.PI / 8);
        s.saveToStorage();
      } else if ((e.key === "d" || e.key === "D") && s.selectedId) {
        s.duplicateItem(s.selectedId);
        s.saveToStorage();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app">
      <Toolbar />
      <div className="workspace">
        <Palette />
        <main className="viewport">
          <Scene />
          {pendingKind && (
            <div className="placing-banner">Click on the floor to place · press Esc to cancel</div>
          )}
          <div className="controls-hint">
            Drag to orbit · scroll to zoom · click a part to select · <kbd>Q</kbd>/<kbd>E</kbd> rotate ·{" "}
            <kbd>D</kbd> duplicate · <kbd>Del</kbd> remove
          </div>
        </main>
        <PropertyPanel />
      </div>
    </div>
  );
}
