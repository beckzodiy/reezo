"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import { canRefract } from "@/lib/telegramWebApp";

const BEVEL = 18; // px of bent glass along the edge
const STRENGTH = 56; // px, twice as far as the picture behind moves at the very edge

interface EdgeMap {
  url: string;
  width: number;
  height: number;
}

/**
 * Draws which way the picture behind the glass is bent at every pixel: red is left and right,
 * green is up and down, and middle grey leaves the pixel where it is.
 */
function drawEdgeMap(width: number, height: number, cornerRadius: number): EdgeMap | null {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const radius = Math.min(cornerRadius, width / 2, height / 2);
  const image = context.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - width / 2;
      const dy = y + 0.5 - height / 2;
      // Distance past the straight part of each side, which is where the corners begin
      const cornerX = Math.abs(dx) - (width / 2 - radius);
      const cornerY = Math.abs(dy) - (height / 2 - radius);
      const outX = Math.max(cornerX, 0);
      const outY = Math.max(cornerY, 0);
      const out = Math.hypot(outX, outY);
      const depth = radius - out - Math.min(Math.max(cornerX, cornerY), 0);

      let normalX = 0;
      let normalY = 0;
      if (out > 0) {
        normalX = (outX / out) * Math.sign(dx);
        normalY = (outY / out) * Math.sign(dy);
      } else if (cornerX > cornerY) normalX = Math.sign(dx);
      else normalY = Math.sign(dy);

      const bend = Math.max(0, 1 - Math.max(depth, 0) / BEVEL) ** 2;
      const i = (y * width + x) * 4;
      image.data[i] = 128 - 127 * bend * normalX;
      image.data[i + 1] = 128 - 127 * bend * normalY;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return { url: canvas.toDataURL(), width, height };
}

/**
 * Apple-style Liquid Glass. "clear" is for bars, buttons and pills, "regular" for sheets, menus
 * and inputs. Use it only for controls that float over the content, never inside other glass.
 */
export default function Glass({
  variant,
  as: Tag = "div",
  className = "",
  style,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { variant: "clear" | "regular"; as?: "div" | "nav" }) {
  const ref = useRef<HTMLDivElement>(null);
  const filterId = useId();
  const [map, setMap] = useState<EdgeMap | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !canRefract()) return;
    const observer = new ResizeObserver(() => {
      const { offsetWidth, offsetHeight } = element;
      if (!offsetWidth || !offsetHeight) return;
      const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius);
      setMap(drawEdgeMap(offsetWidth, offsetHeight, radius));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      {...props}
      ref={ref}
      className={`tg-glass tg-glass-${variant} ${className}`}
      style={{ ...style, ...(map && { "--glass-refraction": `url("#${filterId}")` }) } as CSSProperties}
    >
      {map && (
        <svg aria-hidden className="absolute h-0 w-0">
          <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage href={map.url} width={map.width} height={map.height} preserveAspectRatio="none" result="map" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={STRENGTH}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      {children}
    </Tag>
  );
}
