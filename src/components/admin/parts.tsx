import type { ReactNode } from "react";
import { Icon } from "../tg/profile/parts";

/** Small numbers next to each other, three in a row */
export const Numbers = ({ numbers }: { numbers: [label: string, value: number | string][] }) => (
  <dl className="grid grid-cols-3 gap-y-4 px-2 py-4 text-center">
    {numbers.map(([label, value]) => (
      <div key={label} className="flex min-w-0 flex-col-reverse px-1">
        <dt className="text-xs leading-tight tracking-normal text-[var(--pf-soft)]">{label}</dt>
        <dd className="text-xl font-semibold tabular-nums">{typeof value === "number" ? value.toLocaleString("ru-RU") : value}</dd>
      </div>
    ))}
  </dl>
);

/** A cross at the end of a row */
export const RemoveButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" aria-label={label} onClick={onClick} className="-mr-3 grid h-11 w-11 flex-shrink-0 place-items-center text-[var(--pf-red)]">
    <Icon name="bold-x" size={18} />
  </button>
);

/** Only digits, so that every keyboard and every browser does the same */
export const NumberField = ({
  value,
  max,
  label,
  onChange,
}: {
  value: string;
  max: number;
  label: string;
  onChange: (value: string) => void;
}) => (
  <input
    type="text"
    inputMode="numeric"
    value={value}
    aria-label={label}
    placeholder="0"
    maxLength={String(max).length}
    onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
    className="pf-field max-w-[7rem] text-right tabular-nums"
  />
);

/** A line with a field for a text or a number */
export const FieldRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="pf-row !py-2">
    <span className="min-w-0 flex-1">
      <span className="pf-sub !mt-0">{label}</span>
      {children}
    </span>
  </label>
);
