"use client";

import { useEffect, useId, useRef, useState } from "react";
import { canBend, makeLens, type Lens } from "./lens";
import "./glass.css";

// Red, green and blue are bent a little differently, which gives the edge its thin rainbow
const COLORS = [
  { name: "red", bends: 1, only: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "green", bends: 0.92, only: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "blue", bends: 0.84, only: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
];

interface Props {
  /** The width of the round edge and the thickness of the glass, in points */
  edge: number;
  thickness: number;
  /** Softens what is behind the glass, so that words on it stay readable */
  blur?: number;
  /** Without the rainbow the phone has a third of the work */
  isPlain?: boolean;
  className?: string;
}

/** A pane of glass that fills its parent. It bends the page behind it where the browser can do that, and has the light
 *  on its edges everywhere */
export default function Glass({ edge, thickness, blur = 0, isPlain, className = "" }: Props) {
  const id = `glass${useId().replace(/:/g, "")}`;
  const pane = useRef<HTMLSpanElement>(null);
  const [lens, setLens] = useState<Lens | null>(null);

  useEffect(() => {
    const element = pane.current;
    if (!element || !canBend()) return;
    // The size without the transforms of the parents, so that a moving drop keeps its lens
    const observer = new ResizeObserver(() => {
      const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
      setLens(makeLens(element.offsetWidth, element.offsetHeight, radius, edge, thickness));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [edge, thickness]);

  const size = lens && { x: 0, y: 0, width: lens.width, height: lens.height };
  const bent = lens ? { backdropFilter: `url(#${id})` } : undefined;
  return (
    <span aria-hidden ref={pane} data-bent={lens ? "" : undefined} className={`tg-glass ${className}`}>
      {lens && size && (
        <svg width="0" height="0" className="absolute">
          <filter id={id} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB" {...size}>
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="page" />
            <feImage href={lens.map} preserveAspectRatio="none" result="map" {...size} />
            {isPlain ? (
              <feDisplacementMap in="page" in2="map" scale={lens.scale} xChannelSelector="R" yChannelSelector="G" />
            ) : (
              <>
                {COLORS.map(({ name, bends, only }) => [
                  <feDisplacementMap
                    key={name}
                    in="page"
                    in2="map"
                    scale={lens.scale * bends}
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />,
                  <feColorMatrix key={`only-${name}`} values={only} result={name} />,
                ])}
                <feBlend in="red" in2="green" mode="screen" result="both" />
                <feBlend in="both" in2="blue" mode="screen" />
              </>
            )}
          </filter>
        </svg>
      )}
      <span className="tg-glass-page" style={bent} />
      <span className="tg-glass-rim" />
    </span>
  );
}
