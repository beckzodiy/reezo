import { formatBand } from "@/lib/bands";

const WIDTH = 335;
const HEIGHT = 92;
const MOST = 12;

/** How the band has gone up and down, the last ones on the right */
export default function Trend({ bands, target }: { bands: number[]; target: number | null }) {
  const shown = bands.slice(-MOST);
  const values = [...shown, ...(target !== null ? [target] : [])];
  const [low, high] = [Math.min(...values) - 0.5, Math.max(...values) + 0.5];
  const toY = (band: number) => 12 + (1 - (band - low) / (high - low)) * (HEIGHT - 24);
  const toX = (i: number) => 6 + (i / (shown.length - 1)) * (WIDTH - 52);
  const last = shown.length - 1;
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={shown.map(formatBand).join(", ")} className="ie-trend">
      {target !== null && (
        <>
          <line x1="0" x2={WIDTH - 34} y1={toY(target)} y2={toY(target)} className="ie-trend-target" />
          {Math.abs(toY(target) - toY(shown[last])) > 14 && (
            <text x={WIDTH} y={toY(target)} data-target>
              {formatBand(target)}
            </text>
          )}
        </>
      )}
      <polyline points={shown.map((band, i) => `${toX(i)},${toY(band)}`).join(" ")} />
      <circle cx={toX(last)} cy={toY(shown[last])} r="4.5" />
      <text x={WIDTH} y={toY(shown[last])}>
        {formatBand(shown[last])}
      </text>
    </svg>
  );
}
