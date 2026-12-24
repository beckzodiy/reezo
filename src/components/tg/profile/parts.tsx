import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { Dots } from "../ui";
import symbols from "./symbols.svg";
import { P } from "./texts";

/** Address of the file with all symbols */
export const SYMBOLS: string = symbols.src;

/** A symbol from symbols.svg. It has the color of the text around it. */
export const Icon = ({ name, size, className = "" }: { name: string; size: number; className?: string }) => (
  <svg aria-hidden width={size} height={size} fill="currentColor" className={`flex-shrink-0 ${className}`}>
    <use href={`${SYMBOLS}#${name}`} />
  </svg>
);

const TILE_COLORS = {
  blue: "#1a7fef",
  sky: "#1488ba",
  teal: "#0c8f8a",
  green: "#2a9455",
  orange: "#d9650b",
  pink: "#db4a6c",
  red: "#e0474c",
  grey: "#7a808b",
  dark: "#4b5362",
};
export type TileColor = keyof typeof TILE_COLORS;

/** A small colored square with a white symbol, for the beginning of a row */
export const Tile = ({ icon, color = "blue" }: { icon: string; color?: TileColor }) => (
  <span className="pf-lead pf-tile" style={{ background: TILE_COLORS[color] }}>
    <Icon name={icon} size={20} />
  </span>
);

/** Rows that belong together, with an optional heading above them and a note below */
export function Group({ title, note, children }: { title?: string; note?: string; children?: ReactNode }) {
  return (
    <section className="pf-section">
      {title && <h2 className="pf-heading">{title}</h2>}
      {children && <div className="pf-group">{children}</div>}
      {note && <p className="pf-note">{note}</p>}
    </section>
  );
}

type RowProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** A tile or a symbol */
  lead?: ReactNode;
  label: ReactNode;
  /** A smaller second line */
  sub?: ReactNode;
  /** What stands at the end */
  children?: ReactNode;
};

/** One line of a group. It is a button if something happens when it is pressed. */
export function Row({ lead, label, sub, children, className = "", onClick, ...props }: RowProps) {
  const content = (
    <>
      {lead}
      <span className="pf-label">
        {label}
        {sub && <span className="pf-sub">{sub}</span>}
      </span>
      {children}
    </>
  );
  if (!onClick) return <div className={`pf-row ${className}`}>{content}</div>;
  return (
    <button type="button" onClick={onClick} className={`pf-row ${className}`} {...props}>
      {content}
    </button>
  );
}

/** A row that opens a screen */
export const LinkRow = ({ icon, color, value, ...props }: RowProps & { icon: string; color?: TileColor; value?: ReactNode }) => (
  <Row lead={<Tile icon={icon} color={color} />} {...props}>
    {value !== undefined && <span className="pf-value">{value}</span>}
    <Chevron />
  </Row>
);

/** A blue row that does something. With a lock if it needs Premium */
export const ActionRow = ({ icon, isLocked, className = "", ...props }: RowProps & { icon: string; isLocked?: boolean }) => (
  <Row
    lead={
      <span className="pf-lead">
        <Icon name={`line-${icon}`} size={26} />
      </span>
    }
    className={`text-[var(--pf-blue)] ${className}`}
    {...props}
  >
    {isLocked && <Lock />}
  </Row>
);

export const SwitchRow = ({ isOn, onChange, ...props }: Omit<RowProps, "onChange"> & { isOn: boolean; onChange: (isOn: boolean) => void }) => (
  <Row role="switch" aria-checked={isOn} onClick={() => onChange(!isOn)} {...props}>
    <span className="pf-switch" />
  </Row>
);

export const Chevron = () => <Icon name="bold-right" size={15} className="pf-chevron" />;

export const Lock = () => (
  <span className="text-[var(--pf-faint)]">
    <Icon name="lock" size={16} />
    <span className="sr-only">{P.premiumOnly}</span>
  </span>
);

/** The symbol that Premium brings next to a name */
export const Badge = ({ id, size, className = "" }: { id: string; size: number; className?: string }) => (
  <span role="img" aria-label="Premium" className={`pf-badge ${id === "seal-check" ? "pf-seal" : ""} ${className}`}>
    <Icon name={id} size={size} />
  </span>
);

/** A round glass button, or a longer one with a word */
export const GlassButton = ({ icon, children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: string }) => (
  <button type="button" className={`pf-button pf-glass ${children ? "pf-button-word" : ""} ${className}`} {...props}>
    {icon && <Icon name={`bold-${icon}`} size={22} />}
    {children}
  </button>
);

/** While something is loading, or when that has failed */
export function Waiting({ failed, onRetry }: { failed: string | false; onRetry: () => void }) {
  return (
    <div className="px-12 py-16 text-center text-[var(--pf-soft)]">
      {failed ? (
        <>
          <p role="alert">{failed}</p>
          <button type="button" onClick={onRetry} className="pf-main mx-auto mt-5 max-w-[14rem]">
            {P.retry}
          </button>
        </>
      ) : (
        <Dots />
      )}
    </div>
  );
}

/** A field with a magnifying glass, and a cross that empties it */
export const SearchField = ({
  value,
  label,
  onChange,
  inputRef,
  className = "",
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  className?: string;
}) => (
  <label className={`pf-find ${className}`}>
    <Icon name="bold-search" size={18} />
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={label}
      aria-label={label}
      autoComplete="off"
    />
    {value && (
      <button
        type="button"
        aria-label={P.clear}
        onClick={(event) => {
          onChange("");
          event.currentTarget.closest("label")?.control?.focus();
        }}
      >
        <Icon name="bold-x" size={16} />
      </button>
    )}
  </label>
);
