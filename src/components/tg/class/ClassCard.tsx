import { ChevronRight } from "lucide-react";
import type { MyClass } from "@/lib/classes";
import { Art } from "../ui";
import { C } from "./texts";

/** The own class on the first page, or the way to found one */
export default function ClassCard({ myClass, onOpen }: { myClass: MyClass | null; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="tg-card tg-press mt-3 flex w-full items-center gap-3 rounded-3xl px-4 py-3 text-left">
      <Art name="flag" className="h-12 w-12 flex-shrink-0" />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-heading font-bold [overflow-wrap:anywhere]">{myClass?.name ?? C.open}</span>
        <span className="tg-hint mt-0.5 block text-xs">{myClass ? C.week(myClass.xp, myClass.members) : C.openText}</span>
      </span>
      {!myClass && <span className="flex-shrink-0 text-sm font-bold text-tg-gold-text">{C.prize}</span>}
      <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
    </button>
  );
}
