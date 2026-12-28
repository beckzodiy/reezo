import type { Chart as ChartData } from "@/lib/ielts/writing";

const WIDTH = 340;
const HEIGHT = 230;
const LEFT = 38;
const BOTTOM = 26;
/** As in the exam the pictures have no colours: lines differ by their dashes, and areas by their shade */
const DASHES = ["", "7 4", "2 3.5"];

const toStep = (most: number) => {
  const raw = most / 5;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= raw)!;
};

/** The picture of a Task 1 */
export default function Chart({ chart }: { chart: ChartData }) {
  if (chart.kind === "table")
    return (
      <div className="ie-table">
        <table>
          <thead>
            <tr>
              {chart.head.map((cell) => (
                <th key={cell} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.rows.map(([name, ...cells]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {cells.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if (chart.kind === "shares")
    return (
      <div className="ie-chart ie-shares">
        {chart.pies.map(({ name, values }) => (
          <div key={name}>
            <b>{name}</b>
            <div>
              {values.map((value, i) => (
                <span key={chart.labels[i]} data-shade={i}>
                  <small>{chart.labels[i]}</small>
                  <i style={{ width: `${value}%` }} />
                  <small>{value}%</small>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  const series = chart.kind === "lines" ? chart.lines : chart.bars;
  const step = toStep(Math.max(...series.flatMap(({ values }) => values)));
  const top = Math.ceil(Math.max(...series.flatMap(({ values }) => values)) / step) * step;
  const toY = (value: number) => 12 + (1 - value / top) * (HEIGHT - BOTTOM - 12);
  const wide = (WIDTH - LEFT) / chart.labels.length;
  const toX = (i: number) => (chart.kind === "lines" ? LEFT + 14 + (i / (chart.labels.length - 1)) * (WIDTH - LEFT - 32) : LEFT + wide * (i + 0.5));
  const bar = (wide - 16) / series.length;
  return (
    <figure className="ie-chart">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={series.map(({ name, values }) => `${name}: ${values.join(", ")}`).join("; ")}>
        {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((value) => (
          <g key={value}>
            <line x1={LEFT} x2={WIDTH} y1={toY(value)} y2={toY(value)} className="ie-chart-grid" />
            <text x={LEFT - 6} y={toY(value)} data-side>
              {value}
            </text>
          </g>
        ))}
        {chart.labels.map((label, i) => (
          <text key={label} x={toX(i)} y={HEIGHT - 8}>
            {label}
          </text>
        ))}
        {series.map(({ name, values }, n) =>
          chart.kind === "lines" ? (
            <polyline key={name} points={values.map((value, i) => `${toX(i)},${toY(value)}`).join(" ")} strokeDasharray={DASHES[n]} />
          ) : (
            values.map((value, i) => <rect key={name + i} x={toX(i) - (wide - 16) / 2 + n * bar} y={toY(value)} width={bar - 1.5} height={toY(0) - toY(value)} data-shade={n} />)
          )
        )}
      </svg>
      <figcaption>
        {series.map(({ name }, n) => (
          <span key={name}>
            {chart.kind === "lines" ? (
              <svg viewBox="0 0 26 6" width="26" height="6" aria-hidden>
                <line x1="0" x2="26" y1="3" y2="3" strokeDasharray={DASHES[n]} />
              </svg>
            ) : (
              <i data-shade={n} />
            )}
            {name}
          </span>
        ))}
        <small>{chart.unit}</small>
      </figcaption>
    </figure>
  );
}
