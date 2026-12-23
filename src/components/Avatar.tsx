"use client";

import { useState } from "react";

/** Telegram profile picture, or the first letter of the name if there is none. */
export default function Avatar({
  name,
  photoUrl,
  className,
}: {
  name: string;
  photoUrl?: string | null;
  className: string;
}) {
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
