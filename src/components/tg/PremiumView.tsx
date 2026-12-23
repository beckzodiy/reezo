import { Check } from "lucide-react";
import { BONUS_XP, PREMIUM_BONUS_XP } from "@/lib/premium";
import { BuyPremiumButton } from "./Hearts";
import { Art, Header } from "./ui";
import type { BuyPremium, GameState } from "./types";

const PERKS = [
  "Cheksiz yuraklar: xato qilsangiz ham dars to'xtamaydi",
  `Kunlik bonus 2 barobar: ${BONUS_XP} o'rniga ${PREMIUM_BONUS_XP} XP`,
  "8 ta yangi daraxt: gilos, anor, o'rik, shaftoli, nok, limon, mandarin va kungaboqar",
  "Profil rasmingiz oltin hoshiyada, toj bilan",
  "Reytingda ismingiz yonida 👑 belgisi",
  "Kolleksiyada maxsus Premium kubok",
];

export default function PremiumView({
  game,
  onBuy,
  onBack,
}: {
  game: GameState;
  onBuy: BuyPremium;
  onBack: () => void;
}) {
  return (
    <>
      <Header title="" onBack={onBack} />
      <div className="-mt-10 mb-6 flex flex-col items-center text-center">
        <Art name="crown" className="w-24" />
        <h1 className="mt-3 rounded-full bg-tg-gold px-6 py-1 font-heading text-3xl font-extrabold text-tg-gold-ink">
          Premium
        </h1>
        <p className="mt-2">
          Yuraklar tugashini kutmang,
          <br />
          istagancha o&apos;rganing!
        </p>
      </div>

      <section className="mb-6 rounded-3xl border-2 border-tg-gold-border bg-tg-gold-tint p-5">
        <ul className="space-y-4">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-center gap-3 text-sm font-semibold">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-tg-gold text-tg-gold-ink">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              {perk}
            </li>
          ))}
        </ul>
      </section>

      {game.premiumUntil ? (
        <p className="tg-card rounded-3xl p-5 text-center font-heading font-bold text-tg-gold-text">
          Sizda Premium bor 👑
          <span className="tg-hint mt-1 block font-sans text-xs font-normal">
            {new Date(game.premiumUntil).toLocaleDateString("ru-RU")} gacha to&apos;langan. Obunani Telegram
            sozlamalaridagi &quot;Stars&quot; bo&apos;limida boshqarasiz.
          </span>
        </p>
      ) : (
        <BuyPremiumButton label="Premium olish" onBuy={onBuy} />
      )}
    </>
  );
}
