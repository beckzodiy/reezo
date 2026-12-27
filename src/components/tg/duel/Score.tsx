import Avatar from "@/components/Avatar";
import type { Duel } from "@/lib/duels";
import type { MyProfile } from "@/lib/profile";
import { formatXp } from "../progress";
import { D } from "./texts";
import "./duel.css";

/** Both students with their XP. The bar shows who has the bigger part */
export default function Score({ me, duel: { rival, mine, theirs } }: { me: Pick<MyProfile, "name" | "photoUrl">; duel: Duel }) {
  const isEmpty = mine + theirs === 0;
  return (
    <span className="tg-duel" role="img" aria-label={D.score(rival.name, mine, theirs)}>
      <Avatar name={me.name} photoUrl={me.photoUrl} className="tg-duel-face" />
      <span className="tg-duel-middle">
        <span className="tg-duel-numbers">
          <span>{formatXp(mine)}</span>
          <span className="tg-hint text-base">:</span>
          <span>{formatXp(theirs)}</span>
        </span>
        <span className="tg-duel-bar">
          <span style={{ flexGrow: isEmpty ? 1 : mine }} />
          <span style={{ flexGrow: isEmpty ? 1 : theirs }} />
        </span>
        <span className="tg-duel-names">
          <span>{D.me}</span>
          <span className="truncate">{rival.name}</span>
        </span>
      </span>
      <Avatar name={rival.name} photoUrl={rival.photoUrl} className="tg-duel-face tg-duel-rival" />
    </span>
  );
}

/** Who is ahead, in words */
export const describe = ({ rival, mine, theirs }: Duel) =>
  mine === theirs ? D.even : mine > theirs ? D.ahead(mine - theirs) : D.behind(rival.name, theirs - mine);
