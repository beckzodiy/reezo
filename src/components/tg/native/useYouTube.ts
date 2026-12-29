import { useEffect, useState, type RefObject } from "react";

/** What we use of https://developers.google.com/youtube/iframe_api_reference */
export interface YouTubePlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  setPlaybackRate(rate: number): void;
}

interface YouTubeApi {
  Player: new (frame: HTMLIFrameElement, options: { host: string; events: { onReady: () => void } }) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: Partial<YouTubeApi>;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** Sets no cookies before somebody plays a video */
const HOST = "https://www.youtube-nocookie.com";

export const toEmbed = (video: string) => `${HOST}/embed/${video}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(window.location.origin)}`;

let api: Promise<YouTubeApi> | undefined;
function loadApi(): Promise<YouTubeApi> {
  api ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    window.onYouTubeIframeAPIReady = () => resolve(window.YT as YouTubeApi);
    script.onerror = () => {
      script.remove();
      api = undefined; // so that the next video tries again
      reject(new Error("YouTube"));
    };
    document.head.append(script);
  });
  return api;
}

/** Controls the video in a frame. Null until it answers, and for good if it never does: the video plays without us as well */
export function useYouTube(frame: RefObject<HTMLIFrameElement>): YouTubePlayer | null {
  const [player, setPlayer] = useState<YouTubePlayer | null>(null);
  useEffect(() => {
    let isGone = false;
    loadApi()
      .then(({ Player }) => {
        if (isGone || !frame.current) return;
        const one = new Player(frame.current, { host: HOST, events: { onReady: () => !isGone && setPlayer(one) } });
      })
      .catch(() => {});
    // Not destroy(): it would take the frame out of the page, which React does
    return () => void (isGone = true);
  }, [frame]);
  return player;
}
