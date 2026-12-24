"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Copy, Ellipsis, Eye, EyeOff, History, Lightbulb, MessageSquareText, UserRoundMinus, UserRoundPlus, X } from "lucide-react";
import {
  formatId,
  getItem,
  getVariant,
  isOnSale,
  NOTE_LENGTH,
  type CatalogItem,
  type Collectible,
  type PublicCollectible,
} from "@/lib/collectibles";
import type { CollectibleChanges } from "@/lib/collectionStore";
import type { MyProfile } from "@/lib/profile";
import { playEffect } from "@/lib/sound";
import { useBackButton, useSwipeLock, vibrate } from "@/lib/telegramWebApp";
import { Dots } from "../ui";
import Artwork from "./Artwork";
import BuyBox from "./BuyBox";
import { getCredit } from "./credits";
import { C, CATEGORY_NAMES, ITEM_TEXTS } from "./texts";
import type { Collection } from "./useCollection";

const I = C.item;
const formatDate = (time: number) => new Date(time).toLocaleDateString("ru-RU");

/** Something in the shop, something of the student, or something on the profile of another student */
export type Shown =
  | { from: "shop"; item: CatalogItem }
  | { from: "mine"; thing: Collectible }
  | { from: "student"; thing: PublicCollectible; owner: string };

interface PanelProps {
  shown: Shown;
  coins: number;
  isPremium: boolean;
  me: MyProfile;
  collection: Collection;
  onShow: (shown: Shown) => void;
  onClose: () => void;
  onNavigate: (view: "coins" | "premium") => void;
}

/** The big panel with everything about one thing. It lies over the whole app, also over the tab bar. */
export default function ItemPanel({ shown, coins, isPremium, me, collection, onShow, onClose, onNavigate }: PanelProps) {
  const item = shown.from === "shop" ? shown.item : getItem(shown.thing.item)!;
  // Something of the student can have changed since the panel was opened
  const mine = shown.from === "mine" ? collection.items?.find((c) => c.id === shown.thing.id) ?? shown.thing : null;
  const thing = shown.from === "student" ? shown.thing : mine;
  const isShown = !!mine?.onProfile && !mine.hidden;
  const canBuy = shown.from === "shop" || (!!mine && item.kind === "counted" && isOnSale(item));
  /** The color that is chosen in the shop */
  const [color, setColor] = useState(thing?.variant ?? item.variants[0].id);
  const variantId = thing?.variant ?? color;
  const texts = ITEM_TEXTS[item.id];
  const variant = texts.variants[getVariant(item, variantId).id];
  const credit = getCredit(item.id, variantId);

  const panel = useRef<HTMLDivElement>(null);
  const [flashes, setFlashes] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setEditing] = useState(false);
  const [busy, setBusy] = useState<keyof CollectibleChanges | null>(null);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  /** Goes up with every purchase and starts the celebration */
  const [bought, setBought] = useState(0);

  useBackButton(menuOpen ? () => setMenuOpen(false) : isEditing ? () => setEditing(false) : onClose);
  useSwipeLock();
  useEffect(() => panel.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const change = async (what: keyof CollectibleChanges, changes: CollectibleChanges, done: string) => {
    if (!mine || busy) return;
    setBusy(what);
    try {
      await collection.change(mine.id, changes);
      vibrate("tap");
      setToast({ text: done });
      setEditing(false);
    } catch (error) {
      setToast({ text: error instanceof Error ? error.message : C.failed, isError: true });
    } finally {
      setBusy(null);
    }
  };

  const celebrate = (collectible: Collectible) => {
    playEffect("done");
    vibrate("success");
    setBought((n) => n + 1);
    setFlashes((n) => n + 1);
    onShow({ from: "mine", thing: collectible });
    panel.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyId = async () => {
    setMenuOpen(false);
    const copied = await navigator.clipboard.writeText(formatId(mine!.id)).then(
      () => true,
      () => false
    );
    setToast(copied ? { text: I.copied } : { text: I.copyFailed, isError: true });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      initial={{ backgroundColor: "rgba(0,0,0,0)" }}
      animate={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      exit={{ backgroundColor: "rgba(0,0,0,0)" }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
        transition={{ type: "spring", stiffness: 380, damping: 40 }}
        className="relative mx-auto w-full max-w-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          ref={panel}
          role="dialog"
          aria-modal
          aria-label={texts.name}
          tabIndex={-1}
          onKeyDown={(event) => event.key === "Escape" && onClose()}
          className="tg-panel overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-tg-page focus:outline-none"
        >
          <section className="relative">
            <Artwork
              key={`${item.id} ${variantId}`}
              item={item}
              variant={variantId}
              isLarge
              flashes={flashes}
              className="tg-art-big block w-full"
            />
            {bought > 0 && <Burst key={bought} />}
            {item.category === "cars" && (
              <button type="button" aria-label={I.lights} onClick={() => setFlashes((n) => n + 1)} className="absolute inset-0">
                <span aria-hidden className="tg-tag absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full">
                  <Lightbulb className="h-[1.125rem] w-[1.125rem]" />
                </span>
              </button>
            )}
          </section>

          <div className="px-4 pb-4 pt-4 text-center">
            {bought > 0 && (
              <p key={bought} role="status" className="tg-pop mb-1 font-heading font-bold text-tg-green-text">
                {C.buy.bought}
              </p>
            )}
            <h2 className="font-heading text-2xl font-extrabold">{texts.name}</h2>
            <p className="tg-hint mt-0.5 text-sm font-semibold">
              {thing ? `${I.number(thing.number)} · ` : ""}
              {I.background(variant.background)}
            </p>

            {!thing && item.variants.length > 1 && (
              <div role="group" aria-label={I.variant} className="mt-3 flex justify-center gap-2">
                {item.variants.map(({ id }) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={texts.variants[id].name}
                    aria-pressed={id === variantId}
                    onClick={() => setColor(id)}
                    className={`tg-press overflow-hidden rounded-2xl border-[3px] ${id === variantId ? "border-tg-green" : "border-transparent"}`}
                  >
                    <Artwork item={item} variant={id} className="h-16 w-16" />
                  </button>
                ))}
              </div>
            )}

            {mine && (
              <>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <Action
                    icon={isShown ? UserRoundMinus : UserRoundPlus}
                    label={isShown ? I.offProfile : I.toProfile}
                    busy={busy === "onProfile"}
                    onClick={() =>
                      isShown
                        ? change("onProfile", { onProfile: false }, I.done.offProfile)
                        : change("onProfile", { onProfile: true }, I.done.toProfile)
                    }
                  />
                  <Action
                    icon={mine.hidden ? Eye : EyeOff}
                    label={mine.hidden ? I.show : I.hide}
                    busy={busy === "hidden"}
                    onClick={() => change("hidden", { hidden: !mine.hidden }, mine.hidden ? I.done.show : I.done.hide)}
                  />
                  <Action icon={MessageSquareText} label={I.edit} isOn={isEditing} onClick={() => setEditing(!isEditing)} />
                </div>
                <p className="tg-hint mt-2.5 text-xs font-semibold">
                  {C.state[mine.hidden ? "hidden" : !mine.onProfile ? "private" : me.showThings ? "profile" : "off"]}
                </p>
              </>
            )}

            {mine && (isEditing || mine.note) && (
              <section className="tg-card mt-4 rounded-2xl p-4 text-left">
                <h3 className="font-heading font-bold">{C.note.title}</h3>
                {isEditing ? (
                  <NoteForm
                    note={mine.note}
                    busy={busy === "note"}
                    onSave={(note) => change("note", { note }, I.done.note)}
                    onCancel={() => setEditing(false)}
                  />
                ) : (
                  <p className="mt-1 break-words text-sm">{mine.note}</p>
                )}
                <p className="tg-hint mt-2 text-xs">{C.note.hint}</p>
              </section>
            )}

            <section className="tg-card mt-4 rounded-2xl p-4 text-left">
              <h3 className="font-heading font-bold">{I.about}</h3>
              <p className="mt-1 text-sm">{texts.about}</p>
            </section>

            <h3 className="sr-only">{I.details}</h3>
            <dl className="tg-card mt-4 divide-y-2 divide-tg-line rounded-2xl px-4 text-left text-sm">
              {thing && <Row label={I.owner}>{shown.from === "student" ? shown.owner : I.me(me.name.split(" ")[0])}</Row>}
              {thing && <Row label={I.id}>{formatId(thing.id)}</Row>}
              {thing && <Row label={I.order}>{I.number(thing.number)}</Row>}
              <Row label={I.category}>{CATEGORY_NAMES[item.category]}</Row>
              {variant.name && <Row label={I.variant}>{variant.name}</Row>}
              {texts.english && <Row label={I.english}>{texts.english}</Row>}
              <Row label={I.backgroundLabel}>{variant.background}</Row>
              {thing && (thing.quantity > 1 || item.kind === "counted") && <Row label={I.quantity}>{I.pieces(thing.quantity)}</Row>}
              {thing && <Row label={I.date}>{formatDate(thing.createdAt)}</Row>}
              {mine && <Row label={I.paid}>{C.shop.price(mine.paid)}</Row>}
            </dl>

            {credit && (
              <p className="tg-hint mt-3 text-[11px]">
                {I.photo}:{" "}
                <a href={credit.photoUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  {credit.author}
                </a>
                ,{" "}
                <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  {credit.licence}
                </a>
                , {I.changed}
              </p>
            )}
          </div>

          {canBuy ? (
            <BuyBox
              key={`${item.id} ${bought}`}
              item={item}
              variant={variantId}
              coins={coins}
              isPremium={isPremium}
              sold={collection.sold[item.id] ?? 0}
              isAgain={!!mine}
              onBuy={collection.buy}
              onBought={celebrate}
              onNavigate={onNavigate}
            />
          ) : (
            <div className="tg-panel-footer px-4">
              {shown.from === "student" && isOnSale(item) && (
                <button
                  type="button"
                  onClick={() => onShow({ from: "shop", item })}
                  className="tg-button w-full rounded-full py-3.5 font-heading font-bold"
                >
                  {I.toShop}
                </button>
              )}
            </div>
          )}
        </div>

        <RoundButton label={C.close} className="left-3" onClick={onClose}>
          <X className="h-5 w-5" />
        </RoundButton>
        {mine && (
          <>
            <RoundButton label={C.more} className="right-3" isOpen={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <Ellipsis className="h-5 w-5" />
            </RoundButton>
            {menuOpen && (
              <>
                <div className="absolute inset-0" onClick={() => setMenuOpen(false)} />
                <ul className="tg-pop tg-menu absolute right-3 top-14 w-64 divide-y-2 divide-tg-line overflow-hidden rounded-2xl border-2 border-tg-line bg-tg-page text-sm font-semibold">
                  <MenuItem icon={Copy} label={I.copyId} onClick={copyId} />
                  <MenuItem
                    icon={MessageSquareText}
                    label={C.note.title}
                    onClick={() => {
                      setMenuOpen(false);
                      setEditing(true);
                    }}
                  />
                  <MenuItem icon={History} label={I.history} onClick={() => onNavigate("coins")} />
                </ul>
              </>
            )}
          </>
        )}
        {toast && (
          <p
            key={toast.text}
            role={toast.isError ? "alert" : "status"}
            className={`tg-pop tg-toast ${canBuy ? "tg-toast-high" : ""} absolute inset-x-0 mx-auto w-max max-w-[88%] rounded-full px-4 py-2.5 text-center text-sm font-bold ${
              toast.isError ? "bg-tg-red-tint text-tg-red-text" : "bg-tg-green-tint text-tg-green-text"
            }`}
          >
            {toast.text}
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}

function Action({ icon: Icon, label, busy, isOn, onClick }: { icon: typeof X; label: string; busy?: boolean; isOn?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={isOn}
      onClick={onClick}
      className="tg-press flex min-h-[4.25rem] flex-col items-center justify-center gap-1.5 rounded-2xl bg-tg-blue-tint px-1 py-2.5 text-xs font-bold leading-tight text-tg-blue-text"
    >
      {busy ? (
        <span className="flex h-5 items-center">
          <Dots />
        </span>
      ) : (
        <Icon className="h-5 w-5" />
      )}
      {label}
    </button>
  );
}

function NoteForm({ note, busy, onSave, onCancel }: { note: string; busy: boolean; onSave: (note: string) => void; onCancel: () => void }) {
  const [text, setText] = useState(note);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    field.current?.focus({ preventScroll: true });
    field.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, []);
  return (
    <form
      className="mt-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(text);
      }}
    >
      <textarea
        ref={field}
        value={text}
        rows={3}
        maxLength={NOTE_LENGTH}
        aria-label={C.note.title}
        placeholder={C.note.placeholder}
        onChange={(event) => setText(event.target.value)}
        className="w-full resize-none rounded-xl border-2 border-tg-line bg-tg-soft p-3 text-base placeholder:text-tg-hint focus:border-tg-blue-border focus:outline-none"
      />
      <p className="tg-hint text-right text-xs">
        {text.length} / {NOTE_LENGTH}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancel} className="tg-card rounded-full py-2.5 text-sm font-bold">
          {C.note.cancel}
        </button>
        <button type="submit" disabled={busy} className="tg-button rounded-full py-2.5 text-sm font-bold">
          {busy ? <Dots /> : C.note.save}
        </button>
      </div>
    </form>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-baseline justify-between gap-4 py-3">
    <dt className="tg-hint flex-shrink-0">{label}</dt>
    <dd className="min-w-0 break-words text-right font-bold">{children}</dd>
  </div>
);

const MenuItem = ({ icon: Icon, label, onClick }: { icon: typeof X; label: string; onClick: () => void }) => (
  <li>
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
      <Icon className="h-5 w-5 text-tg-hint" /> {label}
    </button>
  </li>
);

const RoundButton = ({ label, className, isOpen, onClick, children }: { label: string; className: string; isOpen?: boolean; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    aria-label={label}
    aria-expanded={isOpen}
    onClick={onClick}
    className={`tg-tag absolute top-3 flex h-10 w-10 items-center justify-center rounded-full ${className}`}
  >
    {children}
  </button>
);

/** Rays of light behind something that was just bought */
const Burst = () => (
  <span aria-hidden className="tg-burst">
    {Array.from({ length: 12 }, (_, i) => (
      <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />
    ))}
  </span>
);
