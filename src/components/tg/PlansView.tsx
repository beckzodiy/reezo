"use client";

import { Check, Send } from "lucide-react";
import { plans } from "@/lib/plans";
import { openTelegramLink } from "@/lib/telegramWebApp";

export default function PlansView() {
  return (
    <>
      <h1 className="mb-4 font-heading text-2xl font-extrabold">Tariflar</h1>
      <div className="space-y-4">
        {plans.map((p) => (
          <section
            key={p.id}
            className={`tg-card rounded-2xl border-2 p-5 ${p.popular ? "border-primary" : "border-transparent"}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-extrabold">
                  {p.emoji} {p.name}
                </h2>
                {p.popular && <p className="tg-link text-xs font-bold">Eng mashhur</p>}
              </div>
              <p className="whitespace-nowrap text-right">
                <span className="font-heading text-xl font-extrabold">{p.price}</span>{" "}
                <span className="tg-hint text-xs">{p.period}</span>
              </p>
            </div>
            <p className="tg-hint mb-4 mt-2 text-sm">{p.desc}</p>
            <ul className="space-y-2">
              {p.features
                .filter((f) => f.included)
                .map((f) => (
                  <li key={f.text} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" /> {f.text}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <button
        type="button"
        onClick={() => openTelegramLink("https://t.me/qooduq")}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-white"
      >
        <Send className="h-4 w-4" /> @qooduq kanaliga o&apos;tish
      </button>
    </>
  );
}
