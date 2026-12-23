import { Check } from "lucide-react";
import { plans } from "@/lib/plans";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { Art, Header } from "./ui";

export default function PremiumView({ onBack }: { onBack: () => void }) {
  return (
    <>
      <Header title="" onBack={onBack} />
      <div className="-mt-12 mb-5 flex flex-col items-center text-center">
        <p className="text-6xl">👑</p>
        <h1 className="mt-1 bg-gradient-to-b from-amber-100 to-amber-400 bg-clip-text font-heading text-4xl font-extrabold text-transparent">
          Premium
        </h1>
        <p className="mt-2 text-sm">
          To&apos;liq imkoniyatlar
          <br />
          sari bir qadam yaqinroq!
        </p>
        <Art name="mascot-cool" className="-mb-3 mt-3 w-32" />
      </div>

      <div className="relative space-y-4">
        {plans.map((p) => (
          <section key={p.id} className={`tg-card rounded-3xl p-5 ${p.popular ? "ring-2 ring-amber-300/70" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold">
                  {p.emoji} {p.name}
                </h2>
                {p.popular && <p className="text-xs font-bold text-amber-300">Eng mashhur</p>}
              </div>
              <p className="whitespace-nowrap">
                <span className="font-heading text-xl font-bold text-amber-300">{p.price}</span>{" "}
                <span className="tg-hint text-xs">{p.period}</span>
              </p>
            </div>
            <ul className="mt-4 space-y-2.5">
              {p.features
                .filter((f) => f.included)
                .map((f) => (
                  <li key={f.text} className="flex gap-2.5 text-sm">
                    <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-amber-400 text-[#2b1600]">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {f.text}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <button
        type="button"
        onClick={() => openTelegramLink("https://t.me/qooduq")}
        className="tg-button-gold mt-6 w-full rounded-full py-4 font-heading font-bold"
      >
        Batafsil ma&apos;lumot: @qooduq
      </button>
    </>
  );
}
