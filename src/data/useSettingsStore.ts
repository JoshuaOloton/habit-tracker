import { create } from 'zustand';

// TEMPORARY (M3): in-memory settings. M4 moves these into the user's profile in Supabase.

/** How completed days look on the calendar (product decision 6). Never an X. */
export type MarkStyle = 'circle' | 'check';

type SettingsState = {
  markStyle: MarkStyle;
  setMarkStyle: (style: MarkStyle) => void;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  markStyle: 'circle',
  setMarkStyle: (markStyle) => set({ markStyle }),
}));
