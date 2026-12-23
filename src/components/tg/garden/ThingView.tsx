"use client";

import { useEffect, useRef, useState } from "react";
import type { Species, Supply } from "@/lib/garden";
import { useTheme } from "./useTheme";

/** A product or a fruit in 3D, which can be turned with a finger. Without 3D it is a picture. */
export default function ThingView({ thing, picture, className }: { thing: { supply: Supply } | { fruit: Species }; picture: string; className: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const theme = useTheme();
  const key = "supply" in thing ? thing.supply : thing.fruit;

  useEffect(() => {
    let dispose = () => {};
    let isGone = false;
    const box = host.current!;
    void (async () => {
      try {
        const [{ Viewer }, { guessLevel }] = await Promise.all([import("./scene/viewer"), import("./scene/stage")]);
        if (isGone) return;
        const canvas = document.createElement("canvas");
        canvas.className = "h-full w-full";
        const viewer = new Viewer(canvas, guessLevel(), theme);
        const size = new ResizeObserver(() => viewer.resize(box.clientWidth, box.clientHeight));
        dispose = () => {
          size.disconnect();
          viewer.dispose();
          canvas.remove();
        };
        box.append(canvas);
        size.observe(box);
        viewer.resize(box.clientWidth, box.clientHeight);
        await viewer.show(thing);
        if (!isGone) setState("ready");
      } catch (error) {
        console.error("The product cannot be drawn in 3D:", error);
        dispose();
        dispose = () => {};
        if (!isGone) setState("failed");
      }
    })();
    return () => {
      isGone = true;
      dispose();
    };
    // `thing` is a new object every time, its key is not
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, theme]);

  return (
    <div className={`relative ${className}`}>
      {state !== "ready" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" className={`absolute inset-0 m-auto max-h-[88%] max-w-[88%] ${state === "loading" ? "animate-pulse" : ""}`} />
      )}
      <div ref={host} className={`h-full w-full transition-opacity duration-300 ${state === "ready" ? "" : "opacity-0"}`} />
    </div>
  );
}
