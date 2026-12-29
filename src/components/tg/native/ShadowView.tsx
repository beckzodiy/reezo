"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Play, Volume2 } from "lucide-react";
import type { Speaker } from "@/lib/native";
import { playVoice, stopTalking } from "@/lib/sound";
import Bota from "../bota/Bota";
import { Pill, RecordButton } from "../skills/parts";
import { K } from "../skills/texts";
import { useRecorder } from "../skills/useRecorder";
import { Dots, Header } from "../ui";
import { N } from "./texts";
import { toEmbed, useYouTube } from "./useYouTube";

/** About as long as one sentence */
const BACK_SECONDS = 5;
const SLOW = 0.75;
/** Nobody says a sentence faster than that */
const SHORTEST_MS = 1500;

/** A video of a native speaker to talk along with, and one's own voice to compare */
export default function ShadowView({
  speaker,
  onSaid,
  onBack,
}: {
  speaker: Speaker;
  /** The student has said a sentence */
  onSaid: () => void;
  onBack: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const player = useYouTube(frame);
  const [isLoaded, setLoaded] = useState(false);
  const [isSlow, setSlow] = useState(false);
  const recorder = useRecorder();
  const { status, problem, voice } = recorder;
  const isRecording = status === "recording";
  /** Where the video stood when the student began to speak */
  const said = useRef(0);
  useEffect(() => stopTalking, []);
  /** When the microphone went on */
  const since = useRef(0);
  useEffect(() => {
    if (isRecording) since.current = Date.now();
  }, [isRecording]);
  useEffect(() => {
    if (voice && Date.now() - since.current >= SHORTEST_MS) onSaid();
  }, [voice]);

  const goBack = (from: number) => {
    stopTalking();
    player?.seekTo(Math.max(0, from - BACK_SECONDS), true);
    player?.playVideo();
  };
  const record = () => {
    // Otherwise the microphone would hear the video, and an iPhone would turn it down
    player?.pauseVideo();
    said.current = player?.getCurrentTime() ?? 0;
    void recorder.start();
  };

  return (
    <article>
      <Header title={speaker.name} onBack={onBack} />
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-tg-soft">
        {!isLoaded && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold">
            <Bota move="walk" className="w-20" />
            <span>
              {N.video.loading} <Dots />
            </span>
          </div>
        )}
        <iframe
          ref={frame}
          src={toEmbed(speaker.video)}
          title={speaker.name}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          // YouTube refuses to play without knowing which website it is on
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className={`relative h-full w-full border-0 ${isLoaded ? "" : "opacity-0"}`}
        />
      </div>

      {player && (
        <div className="mt-3 flex justify-center gap-2">
          <Pill disabled={isRecording} onClick={() => goBack(player.getCurrentTime())}>
            <RotateCcw className="h-5 w-5 text-tg-blue-text" /> {N.video.back(BACK_SECONDS)}
          </Pill>
          <Pill
            isOn={isSlow}
            onClick={() => {
              player.setPlaybackRate(isSlow ? 1 : SLOW);
              setSlow(!isSlow);
            }}
          >
            <span aria-hidden className="text-xl leading-none">🐢</span> {K.clip.slow}
          </Pill>
        </div>
      )}

      <section className="tg-card mt-3 rounded-3xl px-4 py-3 text-center">
        <p className="text-sm font-semibold">{N.video.hint}</p>
        <div className="mt-3">
          <RecordButton recorder={recorder} onStart={record} isSmall />
        </div>
        {voice && !isRecording && (
          <div className="mt-3 flex justify-center gap-2">
            <Pill
              onClick={() => {
                player?.pauseVideo();
                void playVoice(voice);
              }}
            >
              <Play className="h-5 w-5 text-tg-green-text" fill="currentColor" /> {K.speaking.mine}
            </Pill>
            {player && (
              <Pill onClick={() => goBack(said.current)}>
                <Volume2 className="h-5 w-5 text-tg-blue-text" /> {K.speaking.model}
              </Pill>
            )}
          </div>
        )}
        {problem && status === "ready" ? (
          <p role="alert" className="mt-3 text-sm text-tg-red-text">
            {K.speaking[problem]}
          </p>
        ) : (
          <p className="tg-hint mt-3 text-xs">🔒 {N.video.private}</p>
        )}
      </section>
    </article>
  );
}
