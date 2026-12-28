import { useState } from "react";
import { pay, waitForPayment } from "../tg/pay";
import { toMessage, type Send } from "../tg/useApi";
import { Page } from "./parts";
import { formatDate, T } from "./texts";
import type { IeltsState } from "@/lib/ielts";

/** The same Premium as in Qooduq, whichever of the two has sold it */
export default function Premium({ until, send, onReload, onBack }: { until: string | null; send: Send; onReload: () => Promise<IeltsState>; onBack: () => void }) {
  const [isBusy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const buy = async () => {
    setBusy(true);
    setNote("");
    try {
      const isPaid = await pay(() => send<{ invoiceUrl: string }>("/api/ielts/premium", "POST"));
      if (isPaid && !(await waitForPayment(async () => (await onReload()).premiumUntil !== null))) setNote(T.premium.waiting);
    } catch (error) {
      setNote(toMessage(error));
    }
    setBusy(false);
  };
  return (
    <Page
      title={T.premium.title}
      onBack={onBack}
      footer={
        until ? undefined : (
          <>
            {note && (
              <p role="alert" className="ie-problem">
                {note}
              </p>
            )}
            <button type="button" className="ie-button" onClick={() => void buy()} disabled={isBusy}>
              {T.premium.buy} · {T.premium.price}
            </button>
            <p className="ie-note">{T.premium.about}</p>
          </>
        )
      }
    >
      {until && <p className="ie-message">{T.premium.active(formatDate(until))}</p>}
      <dl className="ie-offer">
        {T.premium.list.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
