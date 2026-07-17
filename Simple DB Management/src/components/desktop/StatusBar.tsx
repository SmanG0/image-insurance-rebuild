"use client";

import { useEffect, useState } from "react";

export function StatusBar() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 30);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- set the clock immediately on mount instead of waiting for the first 30s tick; avoids an SSR/client hydration mismatch since Date can't be rendered on the server.
    setNow(new Date());
    return () => clearInterval(id);
  }, []);

  const timeStr = now
    ? now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    : "";
  const dateStr = now
    ? `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`
    : "";

  return (
    <div className="retro-statusbar">
      <span className="segment">IMAGE INSURANCE BROKERS LTD</span>
      <span className="segment">Administrator</span>
      <span className="flex-1" />
      <span className="segment">{dateStr}</span>
      <span className="segment">{timeStr}</span>
      <span className="segment">CAPS</span>
      <span className="segment">NUM</span>
      <span className="segment">INS</span>
    </div>
  );
}
