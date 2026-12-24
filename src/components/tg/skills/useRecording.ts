import TIMES from "@/lib/skills/times.json";
import { stopTalking, useClip } from "@/lib/sound";

/** A recording from public/skills, with the seconds at which its parts begin */
export function useRecording(name: string) {
  const clip = useClip(`/skills/${name}.mp3`);
  const { time, isPlaying, playFrom } = clip;
  // The last number is the end
  const times = (TIMES as Record<string, number[]>)[name];
  const starts = times.slice(0, -1);
  const length = times[starts.length];
  return {
    ...clip,
    length,
    starts,
    /** Which part is heard at the moment. -1 while nothing is */
    part: isPlaying ? starts.filter((start) => start <= time + 0.05).length - 1 : -1,
    /** Stops, or goes on where it was. At the end it starts again */
    toggle: () => (isPlaying ? stopTalking() : void playFrom(time < length - 0.3 ? time : 0)),
  };
}

export type Recording = ReturnType<typeof useRecording>;
