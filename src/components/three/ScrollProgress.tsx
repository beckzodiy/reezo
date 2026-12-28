"use client";

import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";

/** Thin gradient bar at the top of the page that fills as you scroll. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/tg") || pathname.startsWith("/ielts") || pathname === "/test") return null; // these have their own design
  return (
    <motion.div
      aria-hidden
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed inset-x-0 top-0 z-[60] h-1 bg-gradient-to-r from-primary via-secondary to-accent"
    />
  );
}
