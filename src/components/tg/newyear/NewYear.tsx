import type { CSSProperties } from "react";
import "./newyear.css";

/** Far, near and very near. What is near is bigger and faster. Words can be read through all of them */
const DEPTHS = [
  { count: 10, size: 5, seconds: 17, opacity: 0.6 },
  { count: 7, size: 7, seconds: 13, opacity: 0.7 },
  { count: 5, size: 16, seconds: 10, opacity: 0.6 },
];
/** Steps of this share never fall into a row */
const GOLDEN = 0.618;

const ARM = "M12 12V1.5M12 5L9 2.5M12 5l3-2.5M12 8.5L9.5 6.5M12 8.5l2.5-2";

/**
 * Snow in front of the page, as long as an admin has it on, and lights along the top of the pages that have a place for them.
 * Nothing of it can be touched
 */
export default function NewYear({ hasLights }: { hasLights: boolean }) {
  return (
    <>
      {hasLights && <div aria-hidden className="tg-garland" />}
      <div aria-hidden className="tg-snow">
        {DEPTHS.map(({ count, size, seconds, opacity }, depth) => (
          // The wind moves everything that is equally far away together
          <div key={depth} className="tg-wind" style={{ animationDuration: `${7 - depth}s` }}>
            {Array.from({ length: count }, (_, i) => {
              const place = (i * GOLDEN + depth * 0.29) % 1;
              const time = seconds * (1 + 0.3 * ((i * 0.37) % 1));
              const style = {
                left: `${place * 100}%`,
                width: size,
                height: size,
                // The sky is full of snow from the start
                animationDuration: `${time}s`,
                animationDelay: `${-time * ((i / count + depth * 0.17) % 1)}s`,
                "--shown": opacity,
              } as CSSProperties;
              if (depth < 2) return <i key={i} style={style} />;
              return (
                <svg key={i} viewBox="0 0 24 24" style={style}>
                  {[0, 60, 120, 180, 240, 300].map((turn) => (
                    <path key={turn} d={ARM} transform={`rotate(${turn} 12 12)`} />
                  ))}
                </svg>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
