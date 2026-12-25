// How a pane of glass with a rounded edge bends what lies behind it, as a picture for <feDisplacementMap>

/** How strongly glass bends light */
const GLASS = 1.5;
/** Points of the picture for each point of the page, so that the bent lines are smooth */
const FINE = 2;

export interface Lens {
  /** Red moves a point sideways and green up or down, both towards the middle. Half of each is no movement */
  map: string;
  /** The furthest movement in both directions together, in points */
  scale: number;
  width: number;
  height: number;
}

/** How far light is moved at a place of the edge: 0 is the outer line, 1 is where the flat middle begins */
function bend(place: number, thickness: number) {
  const rest = 1 - place;
  // The edge is a superellipse, which goes over into the flat middle without a visible line
  const high = Math.pow(1 - rest ** 4, 0.25);
  const slope = rest ** 3 / Math.max(high, 0.05) ** 3;
  const falls = Math.atan(slope);
  const goesOn = Math.asin(Math.sin(falls) / GLASS);
  return Math.tan(falls - goesOn) * high * thickness;
}

/** Makes the lens for a pill or a card. `edge` is how wide its round edge is, `thickness` how thick the glass */
export function makeLens(width: number, height: number, radius: number, edge: number, thickness: number): Lens | null {
  const canvas = document.createElement("canvas");
  canvas.width = width * FINE;
  canvas.height = height * FINE;
  const context = canvas.getContext("2d");
  if (!context || !width || !height) return null;

  const steps = Array.from({ length: 65 }, (_, i) => bend(i / 64, thickness));
  const most = Math.max(...steps);
  const image = context.createImageData(canvas.width, canvas.height);
  const corner = Math.min(radius, width / 2, height / 2);
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) {
      const fromX = (x + 0.5) / FINE - width / 2;
      const fromY = (y + 0.5) / FINE - height / 2;
      const outX = Math.abs(fromX) - (width / 2 - corner);
      const outY = Math.abs(fromY) - (height / 2 - corner);
      const long = Math.hypot(Math.max(outX, 0), Math.max(outY, 0));
      const inside = corner - long - Math.min(Math.max(outX, outY), 0);
      let moveX = 0;
      let moveY = 0;
      if (inside < edge) {
        const by = steps[Math.round((Math.max(inside, 0) / edge) * 64)] / most;
        const isCorner = outX > 0 && outY > 0;
        moveX = -Math.sign(fromX) * by * (isCorner ? outX / long : outX > outY ? 1 : 0);
        moveY = -Math.sign(fromY) * by * (isCorner ? outY / long : outX > outY ? 0 : 1);
      }
      const at = (y * canvas.width + x) * 4;
      image.data[at] = 127.5 + moveX * 127.5;
      image.data[at + 1] = 127.5 + moveY * 127.5;
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  context.putImageData(image, 0, 0);
  return { map: canvas.toDataURL(), scale: most * 2, width, height };
}

/** Only Chromium (Telegram on Android and Windows) can bend the page behind an element. Safari says that it can, but
 *  then shows nothing, so asking CSS.supports() is not enough */
export const canBend = () => /\bChrome\/\d/.test(navigator.userAgent) && CSS.supports("backdrop-filter", "url(#a)");
