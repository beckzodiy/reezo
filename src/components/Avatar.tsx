"use client";

import { useState } from "react";

/** Telegram profile picture, or the first letter of the name if there is none. */
export default function Avatar({
  isPremium,
  ...props
}: AvatarProps & { isPremium?: boolean }) {
  if (!isPremium) return <Picture {...props} />;
  return (
    <span className="relative inline-flex flex-shrink-0 rounded-full bg-gradient-to-b from-amber-200 to-amber-500 p-[3px]">
      <Picture {...props} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tg/crown.webp" alt="Premium" className="absolute -right-[12%] -top-[14%] w-[45%] rotate-[20deg]" />
    </span>
  );
}

interface AvatarProps {
  name: string;
  photoUrl?: string | null;
  className: string;
}

function Picture({
  name,
  photoUrl,
  className,
}: AvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (photoUrl && photoUrl !== failedUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(photoUrl)}
        className={`flex-shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`gradient-primary flex flex-shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}
    >
      {(Array.from(name)[0] || "?").toUpperCase()}
    </span>
  );
}
