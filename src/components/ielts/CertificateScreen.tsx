import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { SentCard } from "@/lib/cards";
import { VERIFY_PATH, type Certificate } from "@/lib/ielts";
import { getWebApp, openTelegramLink, supports, useBackButton } from "@/lib/telegramWebApp";
import { drawQr } from "../tg/profile/qr";
import { toMessage, type Send } from "../tg/useApi";
import { Icon } from "./art";
import CertificatePaper from "./CertificatePaper";
import { drawCertificate } from "./drawCertificate";
import { T } from "./texts";

/** Good enough for a phone, and only about 200 KB */
const QUALITY = 0.88;
const LEAVE_MS = 240;

/** Only a picture of what somebody can get. All of it is made up */
export const SAMPLE: Certificate = { number: "EL-2026-00000000", attemptId: "", name: "Jasur Karimov", bands: { listening: 7, reading: 6.5, writing: 6, speaking: 6.5, overall: 6.5 }, takenAt: Date.UTC(2026, 11, 19) };

/** The certificate over the whole screen, to look at and to share. It leans to the finger a little */
export default function CertificateScreen({ certificate, link, send, onClose }: { certificate: Certificate; /** The invitation, for the button under a story */ link: string | null; send: Send; onClose: () => void }) {
  const isSample = certificate === SAMPLE;
  const address = window.location.origin + VERIFY_PATH + certificate.number;
  const [qr, setQr] = useState<{ size: number; path: string } | null>(null);
  const [busy, setBusy] = useState<"story" | "chat" | null>(null);
  const [problem, setProblem] = useState("");
  const [isLeaving, setLeaving] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const close = () => {
    setLeaving(true);
    setTimeout(onClose, LEAVE_MS);
  };
  useBackButton(close);
  useEffect(() => {
    drawQr(address).then(setQr, () => {});
    const timer = setTimeout(() => stage.current?.style.setProperty("--shine", "60%"), 450);
    return () => clearTimeout(timer);
  }, [address]);

  const lean = ({ clientX, clientY }: PointerEvent) => {
    const box = stage.current!.getBoundingClientRect();
    const [x, y] = [(clientX - box.left) / box.width - 0.5, (clientY - box.top) / box.height - 0.5];
    const { style } = stage.current!;
    style.setProperty("--turn-y", `${x * 13}deg`);
    style.setProperty("--turn-x", `${-y * 9}deg`);
    style.setProperty("--shine", `${x * 90}%`);
  };
  const straighten = () => {
    for (const name of ["--turn-x", "--turn-y"]) stage.current?.style.setProperty(name, "0deg");
  };

  const app = getWebApp();
  const canPost = !!app && /^(ios|android)/.test(app.platform) && supports("7.8") !== null;
  /** Kept, because the same story can be posted again */
  const posted = useRef("");
  const upload = async (isForChat: boolean) => {
    const canvas = await drawCertificate(certificate, address);
    const picture = canvas.toDataURL("image/jpeg", QUALITY);
    return send<SentCard>("/api/ielts/certificates", "PUT", { number: certificate.number, picture: picture.slice(picture.indexOf(",") + 1), isForChat });
  };
  const share = async (where: "story" | "chat") => {
    setBusy(where);
    setProblem("");
    try {
      if (where === "story") {
        posted.current ||= (await upload(false)).url;
        app!.shareToStory(posted.current, {
          text: `${T.certificate.story} ${address}`,
          // Telegram lets only its Premium users post a link that opens with a tap
          ...(link && app!.initDataUnsafe.user?.is_premium && { widget_link: { url: link, name: "ELEVEL" } }),
        });
      } else {
        const messages = supports("8.0");
        const messageId = messages?.shareMessage ? (await upload(true)).messageId : null;
        if (messageId) messages!.shareMessage!(messageId);
        else openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(address)}&text=${encodeURIComponent(T.certificate.story)}`);
      }
    } catch (error) {
      setProblem(toMessage(error));
    }
    setBusy(null);
  };

  return (
    <div role="dialog" aria-modal aria-label="ELEVEL Mock Test Certificate" className="el-full el-certificate" data-leaves={isLeaving || undefined}>
      <header>
        <button type="button" onClick={close} aria-label={T.close} className="el-press">
          <Icon name="close" width={2.3} />
        </button>
        <b>{T.certificate.title}</b>
        <span />
      </header>
      <div ref={stage} className="el-stage" onPointerMove={lean} onPointerLeave={straighten} onPointerUp={straighten} onPointerCancel={straighten}>
        <CertificatePaper certificate={certificate} qr={qr} isSample={isSample} />
      </div>
      {isSample ? (
        <p>{T.certificate.sampleText}</p>
      ) : (
        <>
          {problem && <p role="alert">{problem}</p>}
          <div className="el-share">
            {canPost && (
              <button type="button" disabled={busy !== null} onClick={() => void share("story")} className="ie-button el-press">
                {busy === "story" ? T.certificate.draws : T.certificate.toStory}
              </button>
            )}
            <button type="button" disabled={busy !== null} onClick={() => void share("chat")} className="ie-button el-press">
              {busy === "chat" ? T.certificate.draws : T.certificate.toChat}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
