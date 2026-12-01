"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** Section wrapper that swings up into place in 3D when scrolled into view. */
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
  const reduce = useReducedMotion();
  const Tag = as === "section" ? motion.section : motion.div;
  return (
    <Tag
      id={id}
      initial={reduce ? false : { opacity: 0, rotateX: 28, y: 80, scale: 0.94 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformPerspective: 1200, transformOrigin: "50% 0%" }}
      className={className}
    >
      {children}
    </Tag>
  );
}
