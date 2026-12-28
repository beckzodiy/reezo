// Draws the picture that a student shares. Telegram covers the top and the end of a story with its own things, so what matters
// stays between SAFE_TOP and SAFE_END.

import { CARD_HEIGHT as H, CARD_WIDTH as W, type Card } from "@/lib/cards";
import { BOT_NAME } from "@/lib/story";
import { drawQr } from "../profile/qr";
import { K } from "./texts";

const SAFE_TOP = 230;
const SAFE_END = 1600;
const MIDDLE = W / 2;
/** How far the words stay from the sides */
const SIDE = 80;
/** So high that the road ends behind the invitation */
const TOWN = { width: 1440, height: 1080, top: 562 };

/** By day and by night, like the town. The grass goes on below its picture */
const DAY = { town: "/map/home.webp", sky: ["#5fb4cf", "#bfe3ea"], grass: "#97bd70", ink: "#16323a", soft: "#24525e", pill: "#0b7a80", pillInk: "#ffffff" };
const NIGHT = { town: "/map/home-night.webp", sky: ["#0b2233", "#2a5480"], grass: "#3d6757", ink: "#ffffff", soft: "#d3e4ee", pill: "#f2b134", pillInk: "#3d2800" };

const LOOKS = { place: NIGHT, mock: DAY, level: DAY, streak: NIGHT };
const MOVES = { place: "trophy", mock: "grad", level: "strong", streak: "streak" };

async function loadPicture(src: string): Promise<HTMLImageElement> {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return picture;
}

/** What stands in the card */
function getWords(card: Card): { eyebrow: string; big: string; small: string } {
  const T = K.card;
  switch (card.kind) {
    case "place":
      return { eyebrow: T.place.eyebrow(card.period), big: T.place.big(card.place), small: T.place.small(card.xp) };
    case "mock":
      return { eyebrow: T.mock.eyebrow, big: card.overall, small: T.mock.small };
    case "level":
      return { eyebrow: T.level.eyebrow, big: card.level, small: T.level.small(card.lessons, card.xp) };
    case "streak":
      return { eyebrow: T.streak.eyebrow, big: T.streak.big(card.days), small: T.streak.small(card.xp) };
  }
}

export async function drawCard(card: Card, name: string, link: string): Promise<HTMLCanvasElement> {
  const look = LOOKS[card.kind];
  const words = getWords(card);
  const app = document.querySelector(".tg-app") ?? document.body;
  const family = getComputedStyle(app).getPropertyValue("--font-poppins") || "sans-serif";
  const [town, bota, qr] = await Promise.all([
    loadPicture(look.town),
    loadPicture(`/bota/${MOVES[card.kind]}.webp`),
    drawQr(link),
    // Without waiting for it, the first picture would have the font of the phone
    ...["600", "800"].map((weight) => document.fonts.load(`${weight} 100px ${family}`, words.big + name).catch(() => [])),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  /** Words in the middle of `x`, smaller if they are too long */
  const write = (text: string, x: number, y: number, size: number, color: string, room = W - 2 * SIDE, weight = 800, align: CanvasTextAlign = "center") => {
    c.textAlign = align;
    c.fillStyle = color;
    c.font = `${weight} ${size}px ${family}`;
    const width = c.measureText(text).width;
    if (width > room) c.font = `${weight} ${Math.floor((size * room) / width)}px ${family}`;
    c.fillText(text, x, y);
  };
  const box = (x: number, y: number, width: number, height: number, radius: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    // Older iPhones have no roundRect()
    c.moveTo(x + radius, y);
    c.arcTo(x + width, y, x + width, y + height, radius);
    c.arcTo(x + width, y + height, x, y + height, radius);
    c.arcTo(x, y + height, x, y, radius);
    c.arcTo(x, y, x + width, y, radius);
    c.fill();
  };

  const sky = c.createLinearGradient(0, 0, 0, TOWN.top + 260);
  sky.addColorStop(0, look.sky[0]);
  sky.addColorStop(1, look.sky[1]);
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  c.fillStyle = look.grass;
  c.fillRect(0, TOWN.top + TOWN.height - 2, W, H);
  c.drawImage(town, (W - TOWN.width) / 2, TOWN.top, TOWN.width, TOWN.height);

  write("QOODUQ", MIDDLE, SAFE_TOP, 76, look.ink);
  c.font = `800 46px ${family}`;
  const pillWidth = c.measureText(words.eyebrow).width + 88;
  box(MIDDLE - pillWidth / 2, 284, pillWidth, 88, 44, look.pill);
  write(words.eyebrow, MIDDLE, 344, 46, look.pillInk);
  write(words.big, MIDDLE, 610, 270, look.ink);
  write(`${name} · ${words.small}`, MIDDLE, 704, 54, look.soft, W - 2 * SIDE, 600);

  if (card.kind === "mock") {
    const gap = 20;
    const width = (W - 2 * SIDE - 3 * gap) / 4;
    card.parts.forEach(({ name: part, band }, i) => {
      const x = SIDE + i * (width + gap);
      box(x, 746, width, 142, 32, "#ffffff");
      write(band, x + width / 2, 820, 64, "#0b7a80", width - 24);
      write(part, x + width / 2, 864, 32, "#55696f", width - 24, 600);
    });
  }

  const top = 1330;
  const height = SAFE_END - top;
  box(SIDE, top, W - 2 * SIDE, height, 56, "#ffffff");
  // Bo'ta stands on the invitation
  const botaHeight = card.kind === "mock" ? 470 : 590;
  const botaWidth = (bota.naturalWidth / bota.naturalHeight) * botaHeight;
  c.drawImage(bota, MIDDLE - botaWidth / 2, top + 26 - botaHeight, botaWidth, botaHeight);

  // The invitation. The code is always dark on white, because not every camera can read it the other way round
  const inside = 32;
  const side = height - 2 * inside;
  c.save();
  c.translate(SIDE + inside, top + inside);
  c.scale(side / qr.size, side / qr.size);
  c.fillStyle = "#0b0c0f";
  c.fill(new Path2D(qr.path));
  c.restore();
  const x = SIDE + inside + side + 44;
  const room = W - SIDE - inside - x;
  write(K.card.join, x, top + 100, 72, "#16323a", room, 800, "left");
  write(K.card.scan, x, top + 158, 40, "#55696f", room, 600, "left");
  write(BOT_NAME, x, top + 218, 46, "#0b7a80", room, 800, "left");
  return canvas;
}
