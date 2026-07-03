import { CATALOG_BY_KIND } from "../../types";
import { useStore } from "../../store";

const DEG = 180 / Math.PI;

export default function PropertyPanel() {
  const selectedId = useStore((s) => s.selectedId);
  const item = useStore((s) => s.items.find((it) => it.id === s.selectedId) ?? null);
  const updateItem = useStore((s) => s.updateItem);
  const removeItem = useStore((s) => s.removeItem);
  const duplicateItem = useStore((s) => s.duplicateItem);
  const rotateSelected = useStore((s) => s.rotateSelected);
  const saveToStorage = useStore((s) => s.saveToStorage);

  if (!item || !selectedId) {
    return (
      <aside className="panel inspector empty">
        <div className="panel-header">
          <h2>Inspector</h2>
        </div>
        <p className="hint centered">Select a component to edit its name, orientation and state.</p>
      </aside>
    );
  }

  const entry = CATALOG_BY_KIND[item.kind];
  const deg = Math.round((((item.rotationY * DEG) % 360) + 360) % 360);

  return (
    <aside className="panel inspector">
      <div className="panel-header">
        <h2>Inspector</h2>
        <p className="hint">{entry.label}</p>
      </div>

      <label className="field">
        <span>Name</span>
        <input
          value={item.name}
          onChange={(e) => updateItem(item.id, { name: e.target.value })}
          onBlur={saveToStorage}
        />
      </label>

      <label className="field">
        <span>Rotation: {deg}°</span>
        <input
          type="range"
          min={0}
          max={360}
          step={15}
          value={deg}
          onChange={(e) => updateItem(item.id, { rotationY: Number(e.target.value) / DEG })}
          onMouseUp={saveToStorage}
        />
      </label>

      <div className="rotate-row">
        <button onClick={() => rotateSelected(-Math.PI / 8)}>⟲ 22.5°</button>
        <button onClick={() => rotateSelected(Math.PI / 8)}>22.5° ⟳</button>
      </div>

      {entry.animated && (
        <label className="field toggle-field">
          <span>Machine running</span>
          <input
            type="checkbox"
            checked={item.running}
            onChange={(e) => {
              updateItem(item.id, { running: e.target.checked });
              saveToStorage();
            }}
          />
        </label>
      )}

      <p className="coords">
        x {item.position[0].toFixed(1)} · z {item.position[2].toFixed(1)}
      </p>

      <div className="inspector-actions">
        <button className="ghost" onClick={() => duplicateItem(item.id)}>
          Duplicate
        </button>
        <button
          className="danger"
          onClick={() => {
            removeItem(item.id);
            saveToStorage();
          }}
        >
          Delete
        </button>
      </div>

      <p className="desc-block">{entry.description}</p>
    </aside>
  );
}
