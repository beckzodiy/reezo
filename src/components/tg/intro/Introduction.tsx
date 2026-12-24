"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import type IntroOverlay from "./IntroOverlay";

/** Most students have seen their introductions, so the code is only loaded when there is one to show. */
export default function Introduction({
  onFail,
  ...props
}: ComponentProps<typeof IntroOverlay> & {
  /** There is no connection to load it */
  onFail: () => void;
}) {
  const [Overlay, setOverlay] = useState<typeof IntroOverlay | null>(null);
  const fail = useRef(onFail);
  useEffect(() => {
    import("./IntroOverlay").then(
      (module) => setOverlay(() => module.default),
      () => fail.current()
    );
  }, []);
  return Overlay ? <Overlay {...props} /> : <div className="tg-sky fixed inset-0 z-50" />;
}
