"use client";

import { useEffect, useRef, useState } from "react";
import type { SeenTree } from "@/lib/garden";
import GardenCanvas from "../garden/GardenCanvas";
import { getStageName, SPECIES_TEXTS, T } from "../garden/texts";
import { useTheme } from "../garden/useTheme";
import { savesData } from "../intro/tries";
import { useIsTop, useProfileApp } from "./context";
import { Group, Row } from "./parts";
import { P } from "./texts";

const PAD = { top: 10, bottom: 6 };
/** The screen has slid in by then, which would not be smooth while the garden is built */
const WAIT_MS = 500;
/** With less of it on the screen, the rest is under the title and nobody looks at it */
const SEEN_FROM = 0.3;

/** The life tree of a student on its island, just as it is now. A finger turns it. */
export default function TreeCard({ owner, tree: { look, stage } }: { owner?: string; tree: SeenTree }) {
  const { over } = useProfileApp();
  const isTop = useIsTop();
  const theme = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [isSeen, setSeen] = useState(false);
  const [isBuilt, setBuilt] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      // A busy phone tells of several changes at once, and only the last one still counts
      (entries) => setSeen(entries[entries.length - 1].intersectionRatio >= SEEN_FROM),
      { threshold: SEEN_FROM }
    );
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  // Not before somebody looks at it, because it is a lot of work for the phone
  useEffect(() => {
    if (!isSeen || isBuilt || savesData()) return;
    const timer = setTimeout(() => setBuilt(true), WAIT_MS);
    return () => clearTimeout(timer);
  }, [isSeen, isBuilt]);

  return (
    <Group title={P.mine.tree}>
      <div ref={box} className="relative h-80 overflow-hidden">
        <GardenCanvas
          owner={owner}
          look={look}
          stage={stage}
          theme={theme}
          pad={PAD}
          paused={!isSeen || !isTop || over !== null}
          isCard
          isFlat={!isBuilt || over === "intro"}
        />
      </div>
      <Row label={SPECIES_TEXTS[look.species].name} sub={`${getStageName(look.species, stage)}, ${T.stage(stage + 1)}`} />
    </Group>
  );
}
