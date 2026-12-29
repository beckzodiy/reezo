import { useEffect, useState } from "react";

/** Smaller changes come from the bars of the phone, and not from its keyboard */
const LEAST_KEYBOARD = 120;

/** How much of the page the keyboard covers. An iPhone lays it over the page and does not make the page smaller */
export function useKeyboard(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const screen = window.visualViewport;
    if (!screen) return;
    const measure = () => {
      const covered = Math.round(window.innerHeight - screen.height - screen.offsetTop);
      setHeight(covered > LEAST_KEYBOARD ? covered : 0);
    };
    measure();
    screen.addEventListener("resize", measure);
    screen.addEventListener("scroll", measure);
    return () => {
      screen.removeEventListener("resize", measure);
      screen.removeEventListener("scroll", measure);
    };
  }, []);
  return height;
}
