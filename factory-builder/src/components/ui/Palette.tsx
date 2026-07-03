import { CATALOG, type Category } from "../../types";
import { useStore } from "../../store";

const ORDER: Category[] = ["Robots", "Material Handling", "Machining", "Control & Sensing", "Cells & Safety"];

export default function Palette() {
  const pendingKind = useStore((s) => s.pendingKind);
  const setPendingKind = useStore((s) => s.setPendingKind);

  return (
    <aside className="panel palette">
      <div className="panel-header">
        <h2>Component Library</h2>
        <p className="hint">Pick a part, then click the floor to drop it in.</p>
      </div>

      <div className="palette-scroll">
        {ORDER.map((category) => (
          <section key={category} className="palette-group">
            <h3>{category}</h3>
            {CATALOG.filter((c) => c.category === category).map((entry) => {
              const armed = pendingKind === entry.kind;
              return (
                <button
                  key={entry.kind}
                  className={`palette-item ${armed ? "armed" : ""}`}
                  onClick={() => setPendingKind(armed ? null : entry.kind)}
                  title={entry.description}
                >
                  <span className="swatch" style={{ background: entry.accent }} />
                  <span className="palette-text">
                    <span className="palette-label">{entry.label}</span>
                    <span className="palette-desc">{entry.description}</span>
                  </span>
                </button>
              );
            })}
          </section>
        ))}
      </div>
    </aside>
  );
}
