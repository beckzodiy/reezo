"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/tg/ui";

/** Shown instead of an empty page if something in the Mini App breaks. The button starts it again. */
export default function TelegramError({ error }: { error: Error }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="tg-main mx-auto max-w-xl px-4">
      <ErrorState message="Kutilmagan xatolik yuz berdi." onRetry={() => window.location.reload()} />
    </main>
  );
}
