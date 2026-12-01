"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

/**
 * Section wrapper that swings up into place in 3D when scrolled into view.
 * Only on desktop with a mouse: on phones (iOS momentum scrolling reports
 * visibility late, and big 3D layers can fail to paint) the content renders
 * plainly and is always visible.
 */
export default function Reveal3D({
  children,
  className = "",
  delay = 0,
  as = "div",
  id,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section";
  id?: string;
}) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    setEnabled(mq.matches);
  }, []);

  if (!enabled) {
    const Plain = as;
    return (
      <Plain id={id} className={className}>
        {children}
      </Plain>
    );
  }

  const Tag = as === "section" ? motion.section : motion.div;
  return (
    <Tag
      id={id}
      initial={{ opacity: 0, rotateX: 20, y: 60, scale: 0.96 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformPerspective: 1200, transformOrigin: "50% 0%" }}
      className={className}
    >
      {children}
    </Tag>
  );
}
