import { ArrowRight, BookOpen, ChevronRight, Crown, Send, TreePine, Video } from "lucide-react";
import Avatar from "@/components/Avatar";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { formatXp, getRewards, isUnlocked } from "./progress";
import { Header, RewardPicture } from "./ui";
import type { GameState, TgLesson, TgUser, View } from "./types";

export default function ProfileView({
  user,
  game,
  lessons,
  onNavigate,
}: {
  user: TgUser;
  game: GameState;
  lessons: TgLesson[];
  onNavigate: (view: View) => void;
}) {
  const stats = [
    { icon: "💎", value: formatXp(game.xp), label: "Ball" },
    { icon: "🔥", value: game.streak, label: "Kun ketma-ket" },
    { icon: "⭐", value: game.month.myRank ? `${game.month.myRank}-o'rin` : "—", label: "Oylik reyting" },
  ];
  const menu = [
    { icon: BookOpen, label: "Ingliz tili kursi", onClick: () => onNavigate("course") },
    { icon: Video, label: "Video darslar", onClick: () => onNavigate("lessons") },
    { icon: TreePine, label: "Hayot daraxti", onClick: () => onNavigate("tree") },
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
          className={`h-28 w-28 text-4xl shadow-[0_0_45px_rgba(125,110,255,0.8)] ${
            game.premiumUntil ? "" : "ring-4 ring-[#8f9bff]"
          }`}
        />
        <p className="mt-4 max-w-full truncate font-heading text-xl font-bold">{user.name}</p>
        <p className="mt-2 rounded-full border border-amber-300/50 bg-amber-300/15 px-4 py-1 text-xs font-bold text-amber-200">
          {game.premiumUntil ? "👑 Premium" : user.course}
        </p>
      </div>

      <section className="tg-card mb-5 grid grid-cols-3 divide-x divide-white/15 rounded-2xl py-4 text-center">
        {stats.map((s) => (
          <div key={s.label} className="px-1">
            <p className="text-xl">{s.icon}</p>
            <p className="mt-1 font-heading font-bold">{s.value}</p>
            <p className="tg-hint text-xs">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="tg-card mb-5 rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading font-bold">Mening mukofotlarim</h2>
          <button type="button" onClick={() => onNavigate("collection")} className="flex items-center gap-1 py-1 text-xs font-semibold">
            Ko&apos;rish <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {getRewards(game, lessons).map((r) => (
            <RewardPicture key={r.id} id={r.id} unlocked={isUnlocked(r)} />
          ))}
        </div>
      </section>

      <ul className="tg-card divide-y divide-white/10 rounded-2xl px-4">
        {menu.map(({ icon: Icon, label, onClick }) => (
          <li key={label}>
            <button type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3.5 text-left text-sm font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5a34e0]/60">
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
