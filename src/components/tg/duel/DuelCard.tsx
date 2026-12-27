import { ChevronRight } from "lucide-react";
import Avatar from "@/components/Avatar";
import type { DuelState } from "@/lib/duels";
import type { MyProfile } from "@/lib/profile";
import { Art } from "../ui";
import Score, { describe } from "./Score";
import { D } from "./texts";

/** The duel on the first page: the score, an invitation that waits, or the way to begin one */
export default function DuelCard({ me, duels: { duel, calls, sent }, onOpen }: { me: MyProfile; duels: DuelState; onOpen: () => void }) {
  if (duel) {
    const isOver = duel.endsIn === null;
    return (
      <button type="button" onClick={onOpen} className="tg-card tg-press mt-3 block w-full rounded-3xl p-4 text-left">
        <span className="mb-3 flex items-baseline justify-between gap-3">
          <span className="font-heading font-bold">{isOver ? D.over : D.title}</span>
          <span className="tg-hint text-xs font-semibold">{isOver ? "" : D.left(duel.endsIn!)}</span>
        </span>
        <Score me={me} duel={duel} />
        <span className={`mt-3 block text-center text-sm font-bold ${isOver ? "text-tg-main-text" : ""}`}>{isOver ? D.see : describe(duel)}</span>
      </button>
    );
  }
  const [call] = calls;
  return (
    <button type="button" onClick={onOpen} className="tg-card tg-press mt-3 flex w-full items-center gap-3 rounded-3xl px-4 py-3 text-left">
      {call ? (
        <Avatar name={call.rival.name} photoUrl={call.rival.photoUrl} className="h-12 w-12 flex-shrink-0 text-xl" />
      ) : (
        <Art name="trophy" className="h-12 w-12 flex-shrink-0" />
      )}
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-heading font-bold [overflow-wrap:anywhere]">{call ? D.called(call.rival.name) : D.open}</span>
        <span className="tg-hint mt-0.5 block text-xs">{!call && sent ? D.waits(sent.rival.name) : D.openText}</span>
      </span>
      {call ? (
        <span className="tg-button flex-shrink-0 rounded-full px-4 py-2 font-heading text-sm font-bold">{D.look}</span>
      ) : (
        <>
          {!sent && <span className="flex-shrink-0 text-sm font-bold text-tg-gold-text">{D.prize}</span>}
          <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
        </>
      )}
    </button>
  );
}
