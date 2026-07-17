import type { ReactNode } from "react";
import { create } from "zustand";

export interface WindowInstance {
  id: string;
  title: string;
  content: ReactNode;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
}

interface OpenWindowOptions {
  id: string;
  title: string;
  content: ReactNode;
  width?: number;
  height?: number;
}

interface WindowState {
  windows: WindowInstance[];
  nextZ: number;
  openWindow: (opts: OpenWindowOptions) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  resizeWindow: (id: string, width: number, height: number, x?: number, y?: number) => void;
}

export const useWindows = create<WindowState>((set, get) => ({
  windows: [],
  nextZ: 100,

  openWindow: ({ id, title, content, width = 640, height = 440 }) => {
    const existing = get().windows.find((w) => w.id === id);
    if (existing) {
      const z = get().nextZ + 1;
      set((s) => ({
        nextZ: z,
        windows: s.windows.map((w) =>
          w.id === id ? { ...w, content, minimized: false, zIndex: z } : w
        ),
      }));
      return;
    }
    const z = get().nextZ + 1;
    // Every new window opens centered in the viewport, per the desktop's
    // "windows open centered" rule — no cascade offset.
    const viewportW = typeof window !== "undefined" ? window.innerWidth : 1280;
    const viewportH = typeof window !== "undefined" ? window.innerHeight : 800;
    const x = Math.max(0, Math.round((viewportW - width) / 2));
    const y = Math.max(0, Math.round((viewportH - height) / 2));
    set((s) => ({
      nextZ: z,
      windows: [
        ...s.windows,
        {
          id,
          title,
          content,
          x,
          y,
          width,
          height,
          zIndex: z,
          minimized: false,
        },
      ],
    }));
  },

  closeWindow: (id) => {
    set((s) => ({ windows: s.windows.filter((w) => w.id !== id) }));
  },

  focusWindow: (id) => {
    const z = get().nextZ + 1;
    set((s) => ({
      nextZ: z,
      windows: s.windows.map((w) => (w.id === id ? { ...w, zIndex: z, minimized: false } : w)),
    }));
  },

  minimizeWindow: (id) => {
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w)) }));
  },

  moveWindow: (id, x, y) => {
    set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, x, y } : w)) }));
  },

  resizeWindow: (id, width, height, x, y) => {
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, width, height, x: x ?? w.x, y: y ?? w.y } : w
      ),
    }));
  },
}));
