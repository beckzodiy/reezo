// Draws a certificate as a picture for a story or a chat. Telegram covers the top and the end of a story with its own things,
// so the paper stays between them. It looks like CertificatePaper.tsx.

import { formatBand } from "@/lib/bands";
import { CARD_HEIGHT as H, CARD_WIDTH as W } from "@/lib/cards";
import { SKILLS, toCefr, type Certificate } from "@/lib/ielts";
import { drawQr } from "../tg/profile/qr";
import { toStep, writeDate } from "./CertificatePaper";
import { NAMES } from "./texts";

const FONT = `-apple-system, "SF Pro Display", system-ui, Roboto, sans-serif`;
const INK = "#3b1a14";
const SOFT = "#7d4e43";
const DEEP = "#b92c26";
/** The paper */
const P = { x: 80, y: 240, width: W - 160, height: 1340, radius: 60 };
const LEFT = P.x + 70;
const RIGHT = P.x + P.width - 70;

export async function drawCertificate({ number, name, bands, takenAt }: Certificate, address: string): Promise<HTMLCanvasElement> {
  const qr = await drawQr(address);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;

  const box = (x: number, y: number, width: number, height: number, radius: number) => {
    c.beginPath();
    // Older iPhones have no roundRect()
    c.moveTo(x + radius, y);
    c.arcTo(x + width, y, x + width, y + height, radius);
    c.arcTo(x + width, y + height, x, y + height, radius);
    c.arcTo(x, y + height, x, y, radius);
    c.arcTo(x, y, x + width, y, radius);
    c.closePath();
  };
  /** Smaller if there is not enough room */
  const write = (text: string, x: number, y: number, size: number, color: string, { weight = 500, room = RIGHT - x, align = "left" as CanvasTextAlign } = {}) => {
    c.textAlign = align;
    c.fillStyle = color;
    c.font = `${weight} ${size}px ${FONT}`;
    const { width } = c.measureText(text);
    if (width > room) c.font = `${weight} ${Math.floor((size * room) / width)}px ${FONT}`;
    c.fillText(text, x, y);
  };

  const back = c.createRadialGradient(W / 2, 0, 0, W / 2, 0, H * 0.75);
  back.addColorStop(0, "#ff9d6e");
  back.addColorStop(0.6, "#e8553f");
  back.addColorStop(1, "#c93a30");
  c.fillStyle = back;
  c.fillRect(0, 0, W, H);

  c.save();
  c.shadowColor = "rgba(80, 10, 0, 0.45)";
  c.shadowBlur = 70;
  c.shadowOffsetY = 34;
  c.fillStyle = "#fffaf3";
  box(P.x, P.y, P.width, P.height, P.radius);
  c.fill();
  c.restore();

  // The layers in the corner
  c.save();
  box(P.x, P.y, P.width, P.height, P.radius);
  c.clip();
  [850, 720, 596, 478, 365, 257, 154].forEach((radius, i) => {
    c.beginPath();
    c.arc(P.x + P.width - 26, P.y + 40, radius, 0, Math.PI * 2);
    c.fillStyle = `rgba(255, 138, 92, ${0.05 + i * 0.012})`;
    c.fill();
    c.strokeStyle = "#fff";
    c.lineWidth = 4;
    c.stroke();
  });
  c.restore();

  // Three slabs, as in art.tsx
  ["#f7a35c", "#f2705a", "#d93a31"].forEach((color, i) => {
    const [x, y, half] = [LEFT + 38, P.y + 122 - i * 14, 36];
    const slab = (at: number) => {
      c.beginPath();
      c.moveTo(x - half, at);
      c.lineTo(x, at - 17);
      c.lineTo(x + half, at);
      c.lineTo(x, at + 17);
      c.closePath();
      c.fill();
    };
    c.fillStyle = color;
    slab(y + 7);
    c.fillStyle = "rgba(59, 26, 20, 0.18)";
    slab(y + 7);
    c.fillStyle = color;
    slab(y);
    c.strokeStyle = "rgba(255, 255, 255, 0.85)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - half, y);
    c.lineTo(x, y - 17);
    c.lineTo(x + half, y);
    c.stroke();
  });
  write("ELEVEL", LEFT + 96, P.y + 130, 46, INK, { weight: 750 });

  write("ELEVEL Mock Test", LEFT, P.y + 262, 82, INK, { weight: 700 });
  write("Certificate", LEFT, P.y + 352, 82, INK, { weight: 700 });
  c.font = `600 38px ${FONT}`;
  const notice = "Not an official IELTS result";
  c.fillStyle = INK;
  box(LEFT, P.y + 392, c.measureText(notice).width + 56, 72, 24);
  c.fill();
  write(notice, LEFT + 28, P.y + 441, 38, "#fff", { weight: 600 });

  write("Candidate", LEFT, P.y + 550, 38, SOFT);
  write(name, LEFT, P.y + 616, 64, INK, { weight: 650 });

  const floor = P.y + 1010;
  write("Overall band", LEFT, floor - 262, 38, SOFT);
  write(formatBand(bands.overall), LEFT - 8, floor - 92, 196, DEEP, { weight: 700, room: 330 });
  write("CEFR level", LEFT, floor - 8, 38, SOFT);
  write(toCefr(bands.overall), LEFT + 212, floor - 6, 46, INK, { weight: 700 });

  const [from, gap] = [LEFT + 350, 18];
  const width = (RIGHT - from - 3 * gap) / 4;
  SKILLS.forEach((skill, i) => {
    const height = 340 * toStep(bands[skill]);
    const [x, y] = [from + i * (width + gap), floor - height];
    const fill = c.createLinearGradient(0, y, 0, floor);
    fill.addColorStop(0, "#dd4f35");
    fill.addColorStop(1, "#a82822");
    c.fillStyle = fill;
    box(x, y, width, height, 22);
    c.fill();
    write(formatBand(bands[skill]), x + width / 2, y + 56, 46, "#fff", { weight: 700, room: width - 8, align: "center" });
    c.save();
    c.translate(x + width / 2 + 12, floor - 20);
    c.rotate(-Math.PI / 2);
    write(NAMES[skill], 0, 0, 34, "#fff", { weight: 600, room: height - 100 });
    c.restore();
  });

  c.strokeStyle = "rgba(185, 44, 38, 0.35)";
  c.lineWidth = 4;
  c.setLineDash([14, 12]);
  c.beginPath();
  c.moveTo(LEFT, P.y + 1056);
  c.lineTo(RIGHT, P.y + 1056);
  c.stroke();
  c.setLineDash([]);

  // Always dark on white, because not every camera can read it the other way round
  const side = 208;
  const [x, y] = [RIGHT - side, P.y + 1092];
  c.fillStyle = "#fff";
  box(x, y, side, side, 20);
  c.fill();
  c.save();
  c.translate(x + 14, y + 14);
  c.scale((side - 28) / qr.size, (side - 28) / qr.size);
  c.fillStyle = INK;
  c.fill(new Path2D(qr.path));
  c.restore();
  const facts = [
    ["Test date", writeDate(takenAt)],
    ["Number", number],
    ["Check", "Scan the code"],
  ];
  facts.forEach(([label, value], i) => {
    write(label, LEFT, y + 52 + i * 66, 36, SOFT);
    write(value, LEFT + 188, y + 52 + i * 66, 38, INK, { weight: 600, room: x - LEFT - 220 });
  });
  return canvas;
}
