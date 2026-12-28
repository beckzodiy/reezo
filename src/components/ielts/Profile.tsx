import type { ReactNode } from "react";
import { formatBand } from "@/lib/bands";
import { changeDeviceSettings, useDeviceSettings } from "@/lib/deviceSettings";
import { vibrate } from "@/lib/haptics";
import { EXTRAS, getBands, getLevel, LEAGUES, type IeltsState } from "@/lib/ielts";
import { hasOpenMock } from "@/lib/mock";
import { PREMIUM_STARS } from "@/lib/premium";
import { Icon, LEAGUE_COLORS, Star, vars, WARM, type IconName } from "./art";
import { getWidth, Photo, useRings } from "./parts";
import { formatDate, T } from "./texts";
import type { SheetName } from "./sheets";

/** Like the settings of Telegram: a card, and then lines */
export default function Profile({ state, onSheet, onTab, onReminds }: { state: IeltsState; onSheet: (sheet: SheetName) => void; onTab: (tab: "home" | "stats" | "rating") => void; onReminds: (reminds: boolean) => void }) {
  const { name, photoUrl, target, examDay, premiumUntil, mock, progress, certificates, reminds } = state;
  const { vibration } = useDeviceSettings();
  const { band } = getLevel(getBands(state));
  useRings(() => [getWidth() / 2, 120, WARM]);
  const price = (stars: number) => (
    <>
      {stars} <Star />
    </>
  );
  return (
    <main className="el-screen">
      <h1 className="el-title">{T.tabs.profile}</h1>
      <section className="el-glass el-who el-rise" style={vars({ "--lg": LEAGUE_COLORS[progress.league] })}>
        <Photo name={name} url={photoUrl} className="el-photo-large" />
        <h2>{name}</h2>
        <small>{T.rating.league(LEAGUES[progress.league])}</small>
        <div>
          <button type="button" className="el-press" onClick={() => onTab("stats")}>
            <b className="el-num">{progress.streak}</b>
            {T.gain.streak}
          </button>
          <button type="button" className="el-press" onClick={() => onTab("rating")}>
            <b className="el-num">{progress.total.xp.toLocaleString("ru")}</b>
            XP
          </button>
          <button type="button" className="el-press" onClick={() => onTab("home")}>
            <b className="el-num">{band === null ? "–" : formatBand(band)}</b>
            Band
          </button>
        </div>
      </section>
      <div className="el-glass el-set el-rise" style={vars({ "--i": 1 })}>
        <Line icon="goal" color="#d93a31" text={T.goal.title} value={formatBand(target!)} onClick={() => onSheet("goal")} />
        <Line icon="day" color="#c9652a" text={T.goal.day} value={examDay ? formatDate(examDay) : T.goal.noDay} onClick={() => onSheet("goal")} />
        <Line icon="certificate" color="#a87812" text={T.certificate.all} value={String(certificates.length)} onClick={() => onSheet("certificates")} />
      </div>
      <div className="el-glass el-set el-rise" style={vars({ "--i": 2 })}>
        <Line icon="premium" color="#a8325e" text="Premium" value={premiumUntil ? T.premium.until(formatDate(premiumUntil)) : price(PREMIUM_STARS)} onClick={() => onSheet("premium")} />
        <Line icon="exam" color="#b5502e" text="Mock exam" value={hasOpenMock(mock) ? T.mock.isOpen : mock.tickets ? T.count(mock.tickets) : price(EXTRAS.mock.stars)} onClick={() => onSheet("mock")} />
        <Line icon="freeze" color="#3c78b5" text={T.freeze.title} value={progress.freezes ? T.count(progress.freezes) : price(EXTRAS.freeze.stars)} onClick={() => onSheet("freeze")} />
      </div>
      <div className="el-glass el-set el-rise" style={vars({ "--i": 3 })}>
        <Switch icon="bell" color="#c9652a" text={T.profile.reminds} isOn={reminds} onChange={onReminds} />
        <Switch
          icon="vibration"
          color="#8a6a2c"
          text={T.profile.vibration}
          isOn={vibration}
          onChange={(isOn) => {
            changeDeviceSettings({ vibration: isOn });
            vibrate("tick");
          }}
        />
        <Line icon="help" color="#357a70" text={T.help.title} onClick={() => onSheet("help")} />
      </div>
    </main>
  );
}

const Line = ({ icon, color, text, value, onClick }: { icon: IconName; color: string; text: string; value?: ReactNode; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="el-row">
    <i style={{ background: color }}>
      <Icon name={icon} size={19} />
    </i>
    <span className="el-name">{text}</span>
    <span className="el-value el-num">{value}</span>
    <Icon name="next" size={17} />
  </button>
);

const Switch = ({ icon, color, text, isOn, onChange }: { icon: IconName; color: string; text: string; isOn: boolean; onChange: (isOn: boolean) => void }) => (
  <button type="button" role="switch" aria-checked={isOn} onClick={() => onChange(!isOn)} className="el-row">
    <i style={{ background: color }}>
      <Icon name={icon} size={19} />
    </i>
    <span className="el-name">{text}</span>
    <span className="el-switch" />
  </button>
);
