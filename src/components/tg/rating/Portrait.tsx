import { motion } from "framer-motion";
import Avatar from "@/components/Avatar";
import { Art } from "../ui";

/** The colors of the first three places: gold, silver and bronze, their dark edge, and what is written on them */
export const METALS = [
  { color: "#f2b134", edge: "#c98a14", ink: "#3d2800" },
  { color: "#c3d5de", edge: "#9db4bf", ink: "#2c3f49" },
  { color: "#e39a68", edge: "#b96c3b", ink: "#421c05" },
];
export const RISE = { type: "spring", stiffness: 260, damping: 22 } as const;

/** The picture of one of the first three, with the medal, and the crown for the winner. The crown needs 2rem above it */
export default function Portrait({ place, name, photoUrl }: { place: number; name: string; photoUrl: string | null }) {
  return (
    <span className="relative block w-max rounded-full p-1" style={{ background: METALS[place - 1].color }}>
      <Avatar name={name} photoUrl={photoUrl} className={place === 1 ? "h-[4.5rem] w-[4.5rem] text-2xl" : "h-14 w-14 text-xl"} />
      {place === 1 && <Crown />}
      <Art name={`medal${place}`} className="absolute -bottom-2 -right-2 w-8" />
    </span>
  );
}

/** Sits on the ring around the picture of the winner. The ring is a circle around (40, 40) here, so the crown bends with it */
const Crown = () => (
  <motion.svg
    aria-hidden
    viewBox="0 0 80 80"
    strokeWidth="2"
    strokeLinejoin="round"
    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    initial={{ opacity: 0, y: -26, rotate: -18 }}
    animate={{ opacity: 1, y: 0, rotate: 0 }}
    transition={{ ...RISE, delay: 0.7 }}
  >
    <path d="M22.5 5.6 11.1-19.3 28.8-12.8 40-31 51.2-12.8 68.9-19.3 57.5 5.6A38.6 38.6 0 0 0 22.5 5.6Z" fill="#ffc94d" stroke="#ffc94d" />
    <path d="M22.5 5.6 19.4-1.1A46 46 0 0 1 60.6-1.1L57.5 5.6A38.6 38.6 0 0 0 22.5 5.6Z" fill="#d9901a" stroke="#d9901a" />
    <g fill="#f2b134">
      <circle cx="10.4" cy="-20.7" r="2.8" />
      <circle cx="40" cy="-32.5" r="2.8" />
      <circle cx="69.6" cy="-20.7" r="2.8" />
    </g>
    <circle cx="40" cy="-2.7" r="2.3" fill="#d8483f" />
    <g fill="#1ba7b5">
      <circle cx="29.7" cy="-1.4" r="1.8" />
      <circle cx="50.3" cy="-1.4" r="1.8" />
    </g>
  </motion.svg>
);
