"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PHOTO_BYTES, PHOTO_SIZE } from "@/lib/profile";
import { Dots } from "../ui";
import { useClose, useProfileApp } from "./context";
import { Icon } from "./parts";
import { P } from "./texts";

const MAX_ZOOM = 4;

/** How the picture lies in the square: how big, and how far its middle is from the middle of the square. 1 is one side. */
interface Place {
  zoom: number;
  x: number;
  y: number;
}

const middle = (points: { x: number; y: number }[]) => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});

/** Moves and enlarges a new profile picture. Only what lies in the square ever leaves the phone. */
export default function CropScreen({ file }: { file: Blob }) {
  const { setPhoto, say } = useProfileApp();
  const close = useClose();
  const image = useRef<HTMLImageElement>(null);
  const [url, setUrl] = useState<string>();
  const [ratio, setRatio] = useState(1);
  const [place, setPlace] = useState<Place>({ zoom: 1, x: 0, y: 0 });
  const [isSaving, setSaving] = useState(false);
  const fingers = useRef(new Map<number, { x: number; y: number }>());

  // The width and height that cover the square exactly
  const width = Math.max(1, ratio);
  const height = Math.max(1, 1 / ratio);

  useEffect(() => {
    const address = URL.createObjectURL(file);
    setUrl(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  const change = (next: (old: Place) => Place) =>
    setPlace((old) => {
      const { zoom, x, y } = next(old);
      const size = Math.min(MAX_ZOOM, Math.max(1, zoom));
      // No empty corner
      const keep = (value: number, side: number) => Math.max((1 - side * size) / 2, Math.min((side * size - 1) / 2, value));
      return { zoom: size, x: keep(x, width), y: keep(y, height) };
    });

  /** One finger moves the picture, two also enlarge it */
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const held = fingers.current;
    if (!held.has(event.pointerId)) return;
    const measure = () => {
      const points = Array.from(held.values());
      const spread = points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 1;
      return { ...middle(points), spread };
    };
    const before = measure();
    held.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = measure();
    const box = event.currentTarget.getBoundingClientRect();
    // The point between the fingers, from the middle of the square
    const from = { x: (before.x - box.left) / box.width - 0.5, y: (before.y - box.top) / box.height - 0.5 };
    const to = { x: (after.x - box.left) / box.width - 0.5, y: (after.y - box.top) / box.height - 0.5 };
    change((old) => {
      const zoom = Math.min(MAX_ZOOM, Math.max(1, (old.zoom * after.spread) / before.spread));
      const growth = zoom / old.zoom;
      return { zoom, x: to.x + (old.x - from.x) * growth, y: to.y + (old.y - from.y) * growth };
    });
  };
  const release = (event: PointerEvent) => void fingers.current.delete(event.pointerId);

  const save = async () => {
    setSaving(true);
    const photo = await cut(image.current!, place, width, height);
    if (!photo) say(P.photo.notPicture, true);
    else if (await setPhoto(photo)) {
      close();
      say(P.photo.saved);
    }
    setSaving(false);
  };

  return (
    <div className="flex h-full flex-col bg-black text-white" style={{ paddingTop: "calc(var(--pf-top) + 0.25rem)" }}>
      <h1 className="grid h-11 flex-shrink-0 place-items-center font-semibold">{P.photo.crop}</h1>
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <div
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          }}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
          className="relative aspect-square w-full max-w-[min(100%,58vh)] cursor-grab touch-none select-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={image}
            src={url}
            alt=""
            draggable={false}
            onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => setRatio(naturalWidth / naturalHeight || 1)}
            onError={() => {
              close();
              say(P.photo.notPicture, true);
            }}
            className="absolute left-1/2 top-1/2 max-w-none"
            style={{
              width: `${width * 100}%`,
              height: `${height * 100}%`,
              transform: `translate(-50%, -50%) translate(${(place.x / width) * 100}%, ${(place.y / height) * 100}%) scale(${place.zoom})`,
            }}
          />
          <span className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_100vmax_rgba(0,0,0,0.6),inset_0_0_0_1px_rgba(255,255,255,0.7)]" />
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-xl flex-shrink-0 px-6" style={{ paddingBottom: "calc(max(0.75rem, var(--tg-bottom)) + 0.75rem)" }}>
        <label className="flex items-center gap-3.5">
          <Icon name="line-image" size={16} />
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={place.zoom}
            onChange={(event) => {
              const zoom = Number(event.target.value);
              change((old) => ({ zoom, x: (old.x * zoom) / old.zoom, y: (old.y * zoom) / old.zoom }));
            }}
            aria-label={P.photo.zoom}
            className="h-11 min-w-0 flex-1 accent-[#2fb3b3]"
          />
          <Icon name="line-image" size={26} />
        </label>
        <div className="mt-3 flex items-center justify-between">
          <button type="button" onClick={close} className="h-12 px-3">
            {P.cancel}
          </button>
          <button type="button" onClick={save} disabled={isSaving} className="h-12 min-w-[8rem] rounded-full bg-[#0b7a80] px-6 font-semibold">
            {isSaving ? <Dots /> : P.photo.set}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Draws the chosen part as a small JPEG. A new drawing also has no place or time in it, unlike a photo of a phone. */
async function cut(image: HTMLImageElement, { zoom, x, y }: Place, width: number, height: number): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = PHOTO_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#ffffff"; // behind pictures with holes
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
  context.imageSmoothingQuality = "high";
  const [w, h] = [width * zoom * PHOTO_SIZE, height * zoom * PHOTO_SIZE];
  context.drawImage(image, (0.5 + x) * PHOTO_SIZE - w / 2, (0.5 + y) * PHOTO_SIZE - h / 2, w, h);
  for (const quality of [0.86, 0.7, 0.5]) {
    const photo = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!photo || photo.size <= PHOTO_BYTES) return photo;
  }
  return null;
}
