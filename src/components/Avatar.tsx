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
      <img src="/tg/crown.svg" alt="Premium" className="absolute -right-[12%] -top-[14%] w-[45%] rotate-[20deg]" />
    </span>
  );
}

interface AvatarProps {
  name: string;
  photoUrl?: string | null;
  className: string;
}

function Picture({ name, photoUrl, className }: AvatarProps) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  return (
    <span
      aria-hidden
      className={`gradient-primary relative flex flex-shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white ${className}`}
    >
      {(Array.from(name)[0] || "?").toUpperCase()}
      {photoUrl && (
        // Covers the letter once it has loaded
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt=""
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedUrl(photoUrl)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            loadedUrl === photoUrl ? "" : "opacity-0"
          }`}
        />
      )}
    </span>
  );
}
