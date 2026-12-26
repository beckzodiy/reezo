"use client";

import { useState } from "react";

/** The picture of a student, or the first letter of the name if there is none. */
export default function Avatar({ name, photoUrl, className }: { name: string; photoUrl?: string | null; className: string }) {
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
          loading="lazy" // the ranking has all students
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
