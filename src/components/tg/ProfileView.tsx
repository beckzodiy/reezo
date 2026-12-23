import { ArrowRight, BookOpen, ChevronRight, Coins, Crown, Send, TreePine, Video } from "lucide-react";
import Avatar from "@/components/Avatar";
import { getItem } from "@/lib/collectibles";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { OwnedCard } from "./collection/Card";
import type { Shown } from "./collection/ItemPanel";
import Shelf from "./collection/Shelf";
import { C } from "./collection/texts";
import type { Collection } from "./collection/useCollection";
import { formatXp, getRewards, isUnlocked } from "./progress";
import { Header, RewardPicture } from "./ui";
import type { GameState, ShelfName, TgLesson, TgUser, View } from "./types";

export default function ProfileView({
  user,
  game,
  lessons,
  collection,
  onNavigate,
  onShelf,
  onOpen,
}: {
  user: TgUser;
  game: GameState;
  lessons: TgLesson[];
  collection: Collection;
  onNavigate: (view: View) => void;
  /** Opens a part of the collection tab */
  onShelf: (shelf: ShelfName) => void;
  onOpen: (shown: Shown) => void;
}) {
  // What others see here too
  const shown = collection.items?.filter((c) => c.onProfile && !c.hidden) ?? [];
  const stats = [
    { icon: "💎", value: formatXp(game.xp), label: "Ball" },
    { icon: "🔥", value: game.streak, label: "Kun ketma-ket" },
    { icon: "⭐", value: game.month.myRank ? `${game.month.myRank}-o'rin` : "—", label: "Oylik reyting" },
  ];
  const menu = [
    { icon: BookOpen, label: "Ingliz tili kursi", onClick: () => onNavigate("course") },
    { icon: Video, label: "Video darslar", onClick: () => onNavigate("lessons") },
    { icon: TreePine, label: "Hayot daraxti", onClick: () => onNavigate("tree") },
    { icon: Coins, label: `QCOIN: ${game.coins}`, onClick: () => onNavigate("coins") },
    { icon: Crown, label: "Premium", onClick: () => onNavigate("premium") },
    { icon: Send, label: "@qooduq kanali", onClick: () => openTelegramLink("https://t.me/qooduq") },
  ];

  return (
    <>
      <Header title="Profil" />
      <div className="mb-5 flex flex-col items-center text-center">
        <Avatar
          name={user.name}
          photoUrl={user.photoUrl}
          isPremium={!!game.premiumUntil}
          className="h-28 w-28 text-4xl"
        />
        <p className="mt-4 max-w-full truncate font-heading text-xl font-bold">{user.name}</p>
        <p className="mt-2 rounded-full border-2 border-tg-gold-border bg-tg-gold-tint px-4 py-1 text-xs font-bold text-tg-gold-text">
          {game.premiumUntil ? "👑 Premium" : user.course}
        </p>
      </div>

      <section className="tg-card mb-5 grid grid-cols-3 divide-x-2 divide-tg-line rounded-2xl py-4 text-center">
        {stats.map((s) => (
          <div key={s.label} className="px-1">
            <p className="text-xl">{s.icon}</p>
            <p className="mt-1 font-heading font-bold">{s.value}</p>
            <p className="tg-hint text-xs">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="mb-5">
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="font-heading font-bold">{C.profile.title}</h2>
          <button type="button" onClick={() => onShelf("mine")} className="flex items-center gap-1 py-1 text-xs font-semibold">
            {C.profile.all} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {shown.length > 0 ? (
          <Shelf things={shown} getCategory={(c) => getItem(c.item)!.category} getKey={(c) => c.id}>
            {(thing) => <OwnedCard thing={thing} onOpen={() => onOpen({ from: "mine", thing })} />}
          </Shelf>
        ) : (
          <div className="tg-card rounded-2xl p-5 text-center">
            <p className="text-sm font-semibold">{C.profile.empty}</p>
            <p className="tg-hint mt-1 text-sm">{C.profile.emptyText}</p>
            <button
              type="button"
              onClick={() => onShelf(collection.items?.length ? "mine" : "shop")}
              className="tg-button mt-4 rounded-full px-6 py-2.5 text-sm font-bold"
            >
              {C.profile.toMine}
            </button>
          </div>
        )}
      </section>

      <section className="tg-card mb-5 rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading font-bold">Mening mukofotlarim</h2>
          <button type="button" onClick={() => onShelf("rewards")} className="flex items-center gap-1 py-1 text-xs font-semibold">
            Ko&apos;rish <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {getRewards(game, lessons).map((r) => (
            <RewardPicture key={r.id} id={r.id} unlocked={isUnlocked(r)} />
          ))}
        </div>
      </section>

      <ul className="tg-card divide-y-2 divide-tg-line rounded-2xl px-4">
        {menu.map(({ icon: Icon, label, onClick }) => (
          <li key={label}>
            <button type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3.5 text-left text-sm font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tg-blue-tint text-tg-blue-text">
                <Icon className="h-4 w-4" />
              </span>
              <span className="flex-1">{label}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
