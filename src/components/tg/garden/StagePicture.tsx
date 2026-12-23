import type { CSSProperties } from "react";
import type { Species } from "@/lib/garden";

const STAGES = 7;

/** A picture of a tree at one of its seven stages, cut out of the strip with all of them */
export default function StagePicture({
  species,
  stage,
  className = "",
  style,
}: {
  species: Species;
  stage: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      className={`block aspect-[300/330] bg-no-repeat ${className}`}
      style={{
        backgroundImage: `url(/garden/stages-${species}.webp)`,
        backgroundSize: `${STAGES * 100}% 100%`,
        backgroundPositionX: `${(stage / (STAGES - 1)) * 100}%`,
        ...style,
      }}
    />
  );
}
