"use client";

import { useWindows } from "@/lib/store/useWindows";
import { MdiWindow } from "./MdiWindow";

export function WindowHost() {
  const windows = useWindows((s) => s.windows);
  const topZ = windows.reduce((max, w) => Math.max(max, w.zIndex), -1);

  return (
    <>
      {windows.map((w) => (
        <MdiWindow key={w.id} win={w} isTopmost={w.zIndex === topZ} />
      ))}
    </>
  );
}
