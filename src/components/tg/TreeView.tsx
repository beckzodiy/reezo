"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Droplet, Gift, HeartPulse, Leaf, RotateCcw } from "lucide-react";
import {
  getCondition,
  getGrowthFactor,
  getLook,
  getModelLook,
  getStage,
  getStageProgress,
  HARVEST,
  isBasketFull,
  RIPE_FROM,
  RULES,
  type GardenState,
  type Species,
  type Supply,
} from "@/lib/garden";
import type { GardenAction, GardenReply } from "@/lib/gardenStore";
import { vibrate } from "@/lib/haptics";
import { playEffect, type Effect } from "@/lib/sound";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import BasketSheet from "./garden/BasketSheet";
import GardenCanvas, { type GardenHandle } from "./garden/GardenCanvas";
import GardenMenu, { type Panel } from "./garden/GardenMenu";
import StateSheet from "./garden/StateSheet";
import { CONDITION_NAMES, getStageName, SPECIES_TEXTS, T } from "./garden/texts";
import TreesPanel, { type Preview } from "./garden/TreesPanel";
import { useTheme } from "./garden/useTheme";
import WarehousePanel from "./garden/WarehousePanel";
import { Bar, Dots } from "./ui";
import type { GameState, View } from "./types";

/** Water is poured, a bag is opened, a bottle sprays */
const CARE_SOUNDS: Record<Supply, Effect> = { water: "water", food: "feed", medicine: "cure" };
const REFRESH_MS = 5 * 60 * 1000;

const CONDITION_COLORS = {
  healthy: "bg-tg-green-tint text-tg-green-text",
  attention: "bg-tg-gold-tint text-tg-gold-text",
  unhealthy: "bg-tg-red-tint text-tg-red-text",
  severe: "bg-tg-red-tint text-tg-red-text",
  dormant: "bg-tg-soft text-tg-hint",
};

export default function TreeView({
  game,
  isCovered,
  onAct,
  onRefresh,
  onStudy,
  onClaimBonus,
  onOpenChest,
  onNavigate,
}: {
  game: GameState;
  /** Something is open over the garden, so it can rest */
  isCovered: boolean;
  onAct: (command: GardenAction) => Promise<GardenReply>;
  onRefresh: () => void;
  /** Opens the next lesson */
  onStudy: () => void;
  onClaimBonus: () => Promise<void>;
  onOpenChest: () => void;
  onNavigate: (view: View) => void;
}) {
  const theme = useTheme();
  const scene = useRef<GardenHandle>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [item, setItem] = useState<Supply | null>(null);
  const [sheet, setSheet] = useState<"state" | "basket" | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [isAway, setAway] = useState(false);
  /** Without 3D there is no basket to follow */
  const [isFlat, setFlat] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  // The garden as it was before a product arrives or the basket leaves, so that the tree changes at the right moment
  const [before, setBefore] = useState<GardenState | null>(null);
  const garden = before ?? game.garden;

  const closePanel = useCallback(() => {
    setPanel(null);
    setItem(null);
    setPreview(null);
  }, []);
  useSwipeLock();
  useBackButton(sheet ? () => setSheet(null) : item ? () => setItem(null) : panel ? closePanel : null);

  // The basket fills and the soil dries, also while the app is open
  const refresh = useRef(onRefresh);
  useEffect(() => {
    refresh.current = onRefresh;
  });
  useEffect(() => {
    refresh.current();
    const timer = setInterval(() => refresh.current(), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  /** Runs something that the server has to agree to. `effect` is what the garden shows for it. */
  const act = async (command: GardenAction, effect?: () => Promise<void> | undefined) => {
    setBusy(true);
    if (effect) setBefore(game.garden);
    try {
      await onAct(command);
      return effect;
    } catch (error) {
      setToast({ text: error instanceof Error ? error.message : T.failed, isError: true });
      vibrate("error");
      setBefore(null);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const use = async (supply: Supply) => {
    const effect = await act({ action: "use", item: supply }, () => scene.current?.care(supply, () => playEffect(CARE_SOUNDS[supply])));
    if (!effect) return;
    // The list stays open and the tree is seen under it, except on very small phones
    if (window.innerHeight - pad.top - pad.bottom < 150) closePanel();
    else setItem(null);
    if (!scene.current) playEffect(CARE_SOUNDS[supply]);
    await effect();
    playEffect("grow", { delay: 1.6 });
    setBefore(null);
  };

  const sell = async () => {
    const { price } = HARVEST[game.garden.species];
    const effect = await act({ action: "sell" }, () => scene.current?.sell());
    if (!effect) return;
    setSheet(null);
    playEffect("coins");
    setToast({ text: T.basket.sold(price) });
    await effect();
    setBefore(null);
  };

  const choose = async (species: Species) => {
    if ((await act({ action: "species", species })) === null) return;
    playEffect("grow");
    closePanel();
  };

  const claim = async () => {
    setBusy(true);
    try {
      await onClaimBonus();
      setToast({ text: T.bonusTaken(game.bonusXp) });
    } catch {
      setToast({ text: T.bonusFailed, isError: true });
    } finally {
      setBusy(false);
    }
  };

  // ─── Space for the tree ───

  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState(0);
  const [pad, setPad] = useState({ top: 60, bottom: 260 });
  const measure = useCallback(() => {
    const page = root.current;
    if (!page) return;
    const high = page.clientHeight;
    const top = page.querySelector(".tg-garden-menu")!.getBoundingClientRect().top;
    const bar = document.querySelector(".tg-tabbar")?.getBoundingClientRect().top ?? high;
    setPad(
      panelHeight
        ? { top: top + panelHeight + 6, bottom: high - bar + 6 }
        : { top: Math.max(0, top - 6), bottom: high - (card.current?.getBoundingClientRect().top ?? bar) + 2 }
    );
  }, [panelHeight]);
  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root.current!);
    if (card.current) observer.observe(card.current);
    return () => observer.disconnect();
  }, [measure, panel]);

  // The label follows the basket without asking React for every picture
  const label = useRef<HTMLButtonElement>(null);
  const onBasket = useCallback((x: number, y: number, isFront: boolean) => {
    const element = label.current;
    if (!element) return;
    element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
    element.style.opacity = isFront ? "1" : "0";
    element.style.pointerEvents = isFront ? "" : "none";
  }, []);

  const shown = useMemo(
    () =>
      preview
        ? { look: getModelLook(preview.species, preview.stage), stage: preview.stage }
        : { look: getLook(garden, garden.species), stage: getStage(garden) },
    [garden, preview]
  );

  const stage = getStage(garden);
  const condition = getCondition(garden);
  const factor = getGrowthFactor(garden);
  const isRipe = garden.growth >= RIPE_FROM;
  const { fruits, price } = HARVEST[garden.species];
  const hasEnded = garden.chosen !== garden.species;

  return (
    <>
      <main ref={root} className="tg-garden">
        <h1 className="sr-only">{T.title}</h1>
        <GardenCanvas
          look={shown.look}
          stage={shown.stage}
          theme={theme}
          pad={pad}
          paused={isCovered || sheet !== null || item !== null}
          handle={scene}
          onReady={(has3D) => setFlat(!has3D)}
          onBasket={onBasket}
          onAway={setAway}
          onTap={panel ? closePanel : undefined}
          onTapBasket={() => (panel ? closePanel() : isRipe && setSheet("basket"))}
        />

        {!panel && isRipe && !before && (
          <button
            ref={label}
            type="button"
            onClick={() => setSheet("basket")}
            aria-label={T.basket.title(SPECIES_TEXTS[garden.species].name)}
            className={`absolute z-10 flex min-h-[2rem] items-center gap-1 rounded-full px-3 text-sm font-bold shadow-lg ${
              isBasketFull(garden) ? "bg-tg-gold text-tg-gold-ink" : "tg-over"
            }`}
            style={isFlat ? { bottom: pad.bottom + 8, left: "50%", transform: "translateX(-50%)" } : { top: 0, left: 0, opacity: 0 }}
          >
            {isBasketFull(garden) ? (
              <>
                {T.basket.ready(price)} <Coin className="h-5 w-5" />
              </>
            ) : (
              T.basket.label(Math.floor(garden.basket * fruits), fruits)
            )}
          </button>
        )}

        {/* On the left: the balance and what can be collected */}
        <div className="absolute left-3 z-10 flex flex-col items-start gap-2" style={{ top: "calc(var(--tg-top) + 0.75rem)" }}>
          {!panel && (
            <>
              <button
                type="button"
                onClick={() => onNavigate("coins")}
                aria-label={T.coins(game.coins)}
                className="tg-over tg-press flex h-11 items-center gap-1.5 rounded-full pl-1.5 pr-4 font-heading font-bold"
              >
                <Coin className="h-8 w-8" />
                <motion.span key={game.coins} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>
                  {game.coins}
                </motion.span>
              </button>
              {garden.chests > 0 && (
                <button type="button" onClick={onOpenChest} aria-label={T.chest.waiting(garden.chests)} className="tg-over tg-press relative h-14 w-14 rounded-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/garden/chest.webp" alt="" className="tg-nudge m-auto w-12" />
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-tg-red px-1 text-xs font-bold text-white">
                    {garden.chests}
                  </span>
                </button>
              )}
              {!game.bonusClaimed && (
                <button type="button" onClick={claim} disabled={busy} aria-label={T.bonus(game.bonusXp)} className="tg-over tg-press flex h-11 items-center gap-1.5 rounded-full pl-3 pr-4 text-sm font-bold text-tg-gold-text">
                  {busy ? <Dots /> : <Gift className="h-5 w-5" />} +{game.bonusXp} XP
                </button>
              )}
            </>
          )}
        </div>

        <GardenMenu open={panel} page={item} onOpen={(next) => (next ? setPanel(next) : closePanel())} onHeight={setPanelHeight}>
          {panel === "trees" ? (
            <TreesPanel
              current={garden.species}
              stage={stage}
              isPremium={game.premiumUntil !== null}
              preview={preview}
              busy={busy}
              onPreview={setPreview}
              onChoose={choose}
              onPremium={() => onNavigate("premium")}
              onClose={closePanel}
            />
          ) : (
            <WarehousePanel garden={game.garden} item={item} busy={busy} onOpenItem={setItem} onUse={use} onStudy={onStudy} onClose={closePanel} />
          )}
        </GardenMenu>

        {isAway && (
          <button
            type="button"
            onClick={() => scene.current?.reset()}
            aria-label={T.resetView}
            className="tg-over tg-pop absolute right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full"
            style={{ bottom: pad.bottom + 8 }}
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        )}

        {preview && (
          <p className="tg-over pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold" style={{ bottom: pad.bottom + 4 }}>
            {T.trees.preview}: {SPECIES_TEXTS[preview.species].name}
          </p>
        )}

        {!panel && (
          <motion.div
            ref={card}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onAnimationComplete={measure}
            className="tg-over tg-garden-card absolute inset-x-3 z-10 mx-auto max-w-md rounded-3xl p-4"
          >
            {hasEnded && <p className="mb-2 text-xs font-semibold text-tg-gold-text">{T.trees.ended(SPECIES_TEXTS[garden.chosen].name)}</p>}
            <button type="button" onClick={() => setSheet("state")} className="block w-full text-left">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-heading text-lg font-bold">{getStageName(garden.species, stage)}</span>
                <span className={`flex-shrink-0 rounded-full px-3 py-1 text-xs font-bold ${CONDITION_COLORS[condition]}`}>{CONDITION_NAMES[condition]}</span>
              </span>
              <span className="mt-2 block">
                <Bar value={getStageProgress(garden)} max={1} />
              </span>
              <span className="tg-hint mt-1.5 block text-xs">
                {isRipe
                  ? isBasketFull(garden)
                    ? T.basket.full
                    : T.basket.filling(Math.ceil((1 - garden.basket) * RULES.basketHours))
                  : factor === 0
                    ? T.sleeping
                    : T.toNextStage(Math.ceil((RULES.growth.stages[stage + 1] - garden.growth) / factor))}
              </span>
            </button>
            <div className="mt-3 flex items-center gap-2">
              <Gauge icon={Droplet} color="var(--tg-blue)" value={garden.hydration} label={T.state.values.hydration} onClick={() => setPanel("warehouse")} />
              <Gauge icon={Leaf} color="var(--tg-gold)" value={garden.nutrition} label={T.state.values.nutrition} onClick={() => setPanel("warehouse")} />
              <Gauge icon={HeartPulse} color="var(--tg-red)" value={garden.health} label={T.state.values.health} onClick={() => setPanel("warehouse")} />
              <button type="button" onClick={onStudy} data-vibrate="press" className="tg-button ml-1 flex-1 rounded-full py-3 font-heading font-bold">
                {T.study}
              </button>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {toast && (
            <motion.p
              role={toast.isError ? "alert" : "status"}
              initial={{ y: -20, opacity: 0, x: "-50%" }}
              animate={{ y: 0, opacity: 1, x: "-50%" }}
              exit={{ y: -20, opacity: 0, x: "-50%" }}
              className={`absolute left-1/2 z-30 w-max max-w-[calc(100%-2rem)] rounded-full px-5 py-2.5 text-center text-sm font-bold shadow-lg ${
                toast.isError ? "bg-tg-red-tint text-tg-red-text" : "bg-tg-green text-tg-green-ink"
              }`}
              style={{ top: "calc(var(--tg-top) + 1rem)" }}
            >
              {toast.text}
            </motion.p>
          )}
        </AnimatePresence>
      </main>

      {sheet === "state" && (
        <StateSheet
          garden={garden}
          onWarehouse={() => {
            setSheet(null);
            setPanel("warehouse");
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "basket" && <BasketSheet garden={game.garden} busy={busy} onSell={sell} onClose={() => setSheet(null)} />}
    </>
  );
}

const Coin = ({ className }: { className: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/tg/qcoin.webp" alt="" className={className} />
);

/** A round gauge from 0 to 100 */
function Gauge({ icon: Icon, color, value, label, onClick }: { icon: typeof Droplet; color: string; value: number; label: string; onClick: () => void }) {
  const length = 2 * Math.PI * 19;
  return (
    <button type="button" onClick={onClick} aria-label={`${label}: ${Math.round(value)}%`} className="relative h-11 w-11 flex-shrink-0">
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
        <circle cx="22" cy="22" r="19" fill="none" stroke="var(--tg-line)" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r="19"
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${(length * value) / 100} ${length}`}
          strokeOpacity={value < 1 ? 0 : 1}
          className="transition-[stroke-dasharray] duration-700"
        />
      </svg>
      <Icon className="absolute inset-0 m-auto h-[1.1rem] w-[1.1rem]" style={{ color }} fill="currentColor" fillOpacity={0.25} />
    </button>
  );
}
