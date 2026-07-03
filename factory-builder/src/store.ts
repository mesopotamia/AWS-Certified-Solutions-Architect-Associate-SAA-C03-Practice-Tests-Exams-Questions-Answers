import { create } from "zustand";
import { CATALOG_BY_KIND, type ComponentKind, type PlacedItem } from "./types";

const STORAGE_KEY = "factory-builder:layout:v1";

let idCounter = 0;
const nextId = () => `item-${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

/** Rounds a value to the nearest grid line (grid size = 1 world unit). */
export const snap = (value: number, enabled: boolean) => (enabled ? Math.round(value) : value);

interface FactoryState {
  items: PlacedItem[];
  selectedId: string | null;
  gridSnap: boolean;
  showLabels: boolean;
  simulate: boolean;
  /** When set, the next click on the floor drops this component kind. */
  pendingKind: ComponentKind | null;

  setPendingKind: (kind: ComponentKind | null) => void;
  addItem: (kind: ComponentKind, position: [number, number, number]) => void;
  updateItem: (id: string, patch: Partial<PlacedItem>) => void;
  moveItem: (id: string, position: [number, number, number]) => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;
  rotateSelected: (deltaRad: number) => void;
  selectItem: (id: string | null) => void;
  clearAll: () => void;

  toggleGridSnap: () => void;
  toggleLabels: () => void;
  toggleSimulate: () => void;

  loadLayout: (items: PlacedItem[]) => void;
  saveToStorage: () => void;
  loadFromStorage: () => void;
}

function countByKind(items: PlacedItem[], kind: ComponentKind) {
  return items.filter((i) => i.kind === kind).length;
}

export const useStore = create<FactoryState>((set, get) => ({
  items: [],
  selectedId: null,
  gridSnap: true,
  showLabels: true,
  simulate: true,
  pendingKind: null,

  setPendingKind: (kind) => set({ pendingKind: kind }),

  addItem: (kind, position) => {
    const label = CATALOG_BY_KIND[kind].label;
    const index = countByKind(get().items, kind) + 1;
    const item: PlacedItem = {
      id: nextId(),
      kind,
      position,
      rotationY: 0,
      name: `${label} ${index}`,
      running: true,
    };
    set((s) => ({ items: [...s.items, item], selectedId: item.id }));
  },

  updateItem: (id, patch) =>
    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    })),

  moveItem: (id, position) =>
    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, position } : it)),
    })),

  removeItem: (id) =>
    set((s) => ({
      items: s.items.filter((it) => it.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  duplicateItem: (id) => {
    const src = get().items.find((it) => it.id === id);
    if (!src) return;
    const clone: PlacedItem = {
      ...src,
      id: nextId(),
      name: `${src.name} (copy)`,
      position: [src.position[0] + 1, src.position[1], src.position[2] + 1],
    };
    set((s) => ({ items: [...s.items, clone], selectedId: clone.id }));
  },

  rotateSelected: (deltaRad) => {
    const id = get().selectedId;
    if (!id) return;
    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, rotationY: it.rotationY + deltaRad } : it)),
    }));
  },

  selectItem: (id) => set({ selectedId: id }),

  clearAll: () => set({ items: [], selectedId: null }),

  toggleGridSnap: () => set((s) => ({ gridSnap: !s.gridSnap })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleSimulate: () => set((s) => ({ simulate: !s.simulate })),

  loadLayout: (items) => set({ items, selectedId: null }),

  saveToStorage: () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(get().items));
    } catch {
      /* ignore quota / privacy-mode errors */
    }
  },

  loadFromStorage: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PlacedItem[];
      if (Array.isArray(parsed)) set({ items: parsed, selectedId: null });
    } catch {
      /* ignore malformed data */
    }
  },
}));
