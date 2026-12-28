"use client";

import { useEffect, useState } from "react";

/**
 * How many students there are, straight from the database (/api/stats). Until the number is there, and also if it can't be had,
 * its place stays empty: the page never shows a number that is not true.
 */
export default function StudentCount({ label, className }: { label?: string; className?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    fetch("/api/stats")
      .then((response) => (response.ok ? (response.json() as Promise<{ students: number }>) : null))
      .then((stats) => stats && setCount(stats.students))
      .catch(() => undefined);
  }, []);

  return (
    <span className={className} style={count ? undefined : { visibility: "hidden" }}>
      <b>{count ? String(count).replace(/\B(?=(\d{3})+$)/g, "\u00a0") : "000"}</b>
      {label && ` ${label}`}
    </span>
  );
}
