import { useEffect, useState } from "react";
import { vibrate } from "@/lib/haptics";
import { LEAGUES } from "@/lib/ielts";
import { useBackButton } from "@/lib/telegramWebApp";
import { Badge, LEAGUE_COLORS } from "./art";
import { T } from "./texts";

/** When the new slab has landed, see elevel.css */
const LANDS_MS = 1180;

/** The end of a week. In a higher league one more slab falls onto the badge, and it takes the new colour */
export default function Promotion({ league, moved, place, onClose }: { league: number; moved: 1 | -1; place: number; onClose: () => void }) {
  const isUp = moved === 1;
  const [color, setColor] = useState(LEAGUE_COLORS[league - moved]);
  useBackButton(onClose);
  useEffect(() => {
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        if (isUp) vibrate("medium");
        setColor(LEAGUE_COLORS[league]);
      },
      isStill ? 0 : LANDS_MS
    );
    return () => clearTimeout(timer);
  }, [isUp, league]);
  return (
    <div role="dialog" aria-modal aria-label={T.rating.league(LEAGUES[league])} className="el-full el-promotion" style={{ backgroundColor: color }}>
      <Badge league={league} color={color} drops={isUp} />
      <h2>{T.rating.league(LEAGUES[league])}</h2>
      <p>{T.rating.ended(place)}</p>
      <button type="button" onClick={onClose} className="ie-button el-press">
        {T.next}
      </button>
    </div>
  );
}
