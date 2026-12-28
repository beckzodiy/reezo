// What stands in the small sheets: prices, rules and help

import { useState, type ReactNode } from "react";
import { EXTRAS, getMoves, GROUP_SIZE, type Certificate, type ExtraKind, type IeltsState } from "@/lib/ielts";
import { PREMIUM_STARS } from "@/lib/premium";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { formatBand } from "@/lib/bands";
import { pay, waitForPayment } from "../tg/pay";
import { toMessage, type Send } from "../tg/useApi";
import { Icon, Mark, Star } from "./art";
import { formatDate, T } from "./texts";

export type SheetName = "goal" | "mock" | "premium" | "freeze" | "certificates" | "rules" | "help";

export const Points = ({ points }: { points: string[] }) => (
  <ul className="el-points">
    {points.map((point) => (
      <li key={point}>
        <Icon name="check" size={21} width={2.4} />
        {point}
      </li>
    ))}
  </ul>
);

/** Pays with Telegram Stars and waits until the server knows of it */
export function PayButton({ kind, text, send, onReload, hasArrived, isQuiet }: { kind: ExtraKind | "premium"; text: string; send: Send; onReload: () => Promise<IeltsState>; hasArrived: (state: IeltsState) => boolean; isQuiet?: boolean }) {
  const [isBusy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const buy = async () => {
    setBusy(true);
    setNote("");
    try {
      const isPaid = await pay(() => (kind === "premium" ? send("/api/ielts/premium", "POST") : send("/api/ielts/extras", "POST", { kind })));
      if (isPaid && !(await waitForPayment(async () => hasArrived(await onReload())))) setNote(T.pay.waiting);
    } catch (error) {
      setNote(toMessage(error));
    }
    setBusy(false);
  };
  return (
    <>
      {note && (
        <p role="alert" className="ie-problem">
          {note}
        </p>
      )}
      <button type="button" onClick={() => void buy()} disabled={isBusy} className={isQuiet ? "ie-quiet" : "ie-button el-press"}>
        {text} {kind === "premium" ? PREMIUM_STARS : EXTRAS[kind].stars} <Star size={20} />
      </button>
    </>
  );
}

interface Props {
  state: IeltsState;
  send: Send;
  onReload: () => Promise<IeltsState>;
}

export const PremiumSheet = ({ state: { premiumUntil }, ...rest }: Props) => (
  <>
    <h2>Premium</h2>
    <p className="el-sub">{premiumUntil ? T.premium.active(formatDate(premiumUntil)) : T.premium.about}</p>
    <Points points={T.premium.list} />
    {!premiumUntil && <PayButton kind="premium" text={T.premium.buy} hasArrived={(now) => now.premiumUntil !== null} {...rest} />}
  </>
);

export const FreezeSheet = ({ state, ...rest }: Props) => {
  const { freezes } = state.progress;
  return (
    <>
      <h2>{T.freeze.title}</h2>
      <p className="el-sub el-gap">
        {T.freeze.text} {T.freeze.left(freezes)}
      </p>
      {freezes < T.freeze.most && <PayButton kind="freeze" text={T.freeze.buy} hasArrived={(now) => now.progress.freezes > freezes} {...rest} />}
    </>
  );
};

export const CertificatesSheet = ({ certificates, onOpen, onSample }: { certificates: Certificate[]; onOpen: (certificate: Certificate) => void; onSample: () => void }) =>
  certificates.length ? (
    <>
      <h2>{T.certificate.all}</h2>
      <ul className="el-items">
        {certificates.map((certificate) => (
          <li key={certificate.number}>
            <button type="button" onClick={() => onOpen(certificate)}>
              <span>
                <b>{formatDate(certificate.takenAt)}</b>
                <small className="el-num">{certificate.number}</small>
              </span>
              <b className="el-num">{formatBand(certificate.bands.overall)}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  ) : (
    <div className="el-empty">
      <Mark size={110} />
      <h2>{T.certificate.none}</h2>
      <p className="el-sub el-gap">{T.certificate.noneText}</p>
      <button type="button" onClick={onSample} className="ie-button el-press">
        {T.certificate.sample}
      </button>
    </div>
  );

/** The rule itself is getMoves(). A league in the middle shows both ways */
const SIZES = [
  [`20–${GROUP_SIZE}`, 20],
  ["10–19", 0],
  [T.rating.fewer, 1],
] as const;

export function RulesSheet({ onClose }: { onClose: () => void }) {
  return (
    <>
      <h2>{T.rating.rules}</h2>
      <p className="el-sub">{T.rating.rulesText}</p>
      <table className="el-table">
        <thead>
          <tr>
            {T.rating.columns.map((name) => (
              <th key={name}>{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SIZES.map(([name, size]) => {
            const { up, down } = getMoves(size, 1);
            return (
              <tr key={name}>
                <td>{name}</td>
                <td>{size ? T.rating.top(up) : "top 20%"}</td>
                <td>{size ? T.rating.last(down) : T.rating.lastPart}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Close onClose={onClose} />
    </>
  );
}

export const HelpSheet = ({ link }: { link: string | null }) => (
  <>
    <h2>{T.help.title}</h2>
    <p className="el-sub el-gap">{T.help.text}</p>
    {link && (
      <button type="button" onClick={() => openTelegramLink(link.split("?")[0])} className="ie-button el-press">
        {T.help.open}
      </button>
    )}
  </>
);

const Close = ({ onClose, children = T.clear }: { onClose: () => void; children?: ReactNode }) => (
  <button type="button" onClick={onClose} className="ie-button el-press">
    {children}
  </button>
);
