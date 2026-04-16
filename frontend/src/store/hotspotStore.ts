import { create } from 'zustand';
import { Hotspot } from '../types';

interface HotspotStore {
  hotspots: Hotspot[];
  total: number;
  loading: boolean;
  error: string | null;
  selectedHotspot: Hotspot | null;

  // Actions
  setHotspots: (hotspots: Hotspot[]) => void;
  setTotal: (total: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedHotspot: (hotspot: Hotspot | null) => void;
}

export const useHotspotStore = create<HotspotStore>((set) => ({
  hotspots: [],
  total: 0,
  loading: false,
  error: null,
  selectedHotspot: null,

  setHotspots: (hotspots) => set({ hotspots }),
  setTotal: (total) => set({ total }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setSelectedHotspot: (hotspot) => set({ selectedHotspot: hotspot }),
}));
