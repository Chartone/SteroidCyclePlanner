import { create } from 'zustand';
import {
  defaultProtocol,
  makeEntry,
  todayIso,
  type CompoundEntry,
  type ProtocolState,
} from '../lib/urlState';

interface ProtocolStore extends ProtocolState {
  addEntry: (patch?: Partial<CompoundEntry>) => void;
  updateEntry: (id: string, patch: Partial<CompoundEntry>) => void;
  removeEntry: (id: string) => void;
  reset: () => void;
  load: (state: ProtocolState) => void;
  setField: (patch: Partial<Pick<ProtocolState, 'name' | 'author' | 'lengthWeeks' | 'startDate' | 'dynamicDate'>>) => void;
}

export const useProtocolStore = create<ProtocolStore>((set) => ({
  ...defaultProtocol(),
  addEntry: (patch = {}) =>
    set((state) => ({
      entries: [...state.entries, makeEntry({ to: state.lengthWeeks, ...patch })],
    })),
  updateEntry: (id, patch) =>
    set((state) => ({
      entries: state.entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    })),
  removeEntry: (id) =>
    set((state) => ({
      entries: state.entries.length > 1 ? state.entries.filter((entry) => entry.id !== id) : state.entries,
    })),
  reset: () => set({ ...defaultProtocol(), startDate: todayIso() }),
  load: (next) => set({ ...next }),
  setField: (patch) => set(patch),
}));
