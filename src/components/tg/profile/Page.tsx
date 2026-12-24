"use client";

import { useState, type ReactNode, type Ref } from "react";
import { useClose } from "./context";
import { GlassButton } from "./parts";
import { P } from "./texts";

/** How far a page is scrolled when the name at its top is no longer seen */
const TOP_HEIGHT = 128;
const LITTLE = 4;

/** A page that scrolls under its buttons. The title is always there, or takes over from a big one that is scrolled away. */
export default function Page({
  title,
  isTitleLate,
  left,
  right,
  footer,
  scroller,
  children,
}: {
  /** Null if something else fills the bar */
  title?: ReactNode;
  /** The page begins with a big picture or name of its own */
  isTitleLate?: boolean;
  /** Instead of the button that goes back */
  left?: ReactNode;
  right?: ReactNode;
  /** Stays at the bottom */
  footer?: ReactNode;
  scroller?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const close = useClose();
  const [isDown, setDown] = useState(false);
  return (
    <>
      <div className="pf-bar">
        {left ?? <GlassButton icon="left" aria-label={P.back} onClick={close} />}
        {title !== null && (
          <div data-hidden={isTitleLate && !isDown} aria-hidden={isTitleLate} className="pf-bar-title">
            {typeof title === "string" ? <h1 className="truncate">{title}</h1> : title}
          </div>
        )}
        {/* As wide as the button on the left, so that the title is in the middle */}
        {right ?? <span className="w-11 flex-shrink-0" />}
      </div>
      <div aria-hidden data-hidden={!isDown} className="pf-fade" />
      <div
        ref={scroller}
        onScroll={(event) => setDown(event.currentTarget.scrollTop > (isTitleLate ? TOP_HEIGHT : LITTLE))}
        className="pf-scroll"
      >
        <div className="pf-content">
          {children}
          {footer && <div className="pf-foot">{footer}</div>}
        </div>
      </div>
    </>
  );
}
