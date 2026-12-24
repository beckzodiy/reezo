import type { CSSProperties } from "react";
import type { Species } from "@/lib/garden";

const STAGES = 7;
const [WIDTH, HEIGHT] = [300, 330];

/** A picture of a tree at one of its seven stages, cut out of the strip with all of them. It stands at the bottom of its box. */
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
    <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax meet" className={className} style={style}>
      {/* Hides the other stages, also if the box is wider than the picture */}
      <svg width={WIDTH} height={HEIGHT}>
        <image href={`/garden/stages-${species}.webp`} x={-stage * WIDTH} width={STAGES * WIDTH} height={HEIGHT} />
      </svg>
    </svg>
  );
}
