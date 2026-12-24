"use client";

// The exercises for the four skills and the exam. Their texts are long, so they are only loaded when they are needed.

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ErrorState, Loader } from "../ui";
import type { PageProps, SkillPlayerProps } from "./all";

type All = typeof import("./all");
let all: All | null = null;

export async function preloadSkills(): Promise<All> {
  all ??= await import("./all");
  return all;
}

function Later({ children }: { children: (all: All) => ReactNode }) {
  const [loaded, setLoaded] = useState(all);
  const [isFailed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    preloadSkills().then(setLoaded, () => setFailed(true));
  }, []);
  useEffect(load, [load]);
  if (loaded) return children(loaded);
  return isFailed ? <ErrorState message="" onRetry={load} /> : <Loader />;
}

/** The exercises of a skill, or what the exam is like */
export const LaterPage = (props: PageProps) => <Later>{({ Page }) => <Page {...props} />}</Later>;
/** One exercise, or the exam. It covers the whole screen */
export const LaterPlayer = (props: SkillPlayerProps) => <Later>{({ SkillPlayer }) => <SkillPlayer {...props} />}</Later>;
