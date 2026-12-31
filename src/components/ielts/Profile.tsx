import type { ReactNode } from "react";
import { formatBand } from "@/lib/bands";
import { changeDeviceSettings, useDeviceSettings } from "@/lib/deviceSettings";
import { vibrate } from "@/lib/haptics";
import { EXTRAS, getBands, getLevel, LEAGUES, type IeltsState } from "@/lib/ielts";
import { hasOpenMock } from "@/lib/mock";
import { PREMIUM_STARS } from "@/lib/premium";
import { Icon, LEAGUE_COLORS, Star, vars, WARM, type IconName } from "./art";
import { Count, Letters } from "./moving";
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
      <Letters text={T.tabs.profile} className="el-title" />
      <section className="el-glass el-who el-rise" style={vars({ "--lg": LEAGUE_COLORS[progress.league] })}>
        <Photo name={name} url={photoUrl} className="el-photo-large" />
        <h2>{name}</h2>
        <small>{T.rating.league(LEAGUES[progress.league])}</small>
        <div>
          <button type="button" className="el-press" onClick={() => onTab("stats")}>
            <b className="el-num">
              <Count to={progress.streak} />
            </b>
            {T.gain.streak}
          </button>
          <button type="button" className="el-press" onClick={() => onTab("rating")}>
            <b className="el-num">
              <Count to={progress.total.xp} write={(n) => Math.round(n).toLocaleString("ru")} />
            </b>
            XP
          </button>
          <button type="button" className="el-press" onClick={() => onTab("home")}>
            <b className="el-num">{band === null ? "–" : formatBand(band)}</b>
            Band
          </button>
        </div>
      </section>
      <div className="el-glass el-set el-rise" style={vars({ "--i": 1 })}>
        <Line icon="goal" text={T.goal.title} value={formatBand(target!)} onClick={() => onSheet("goal")} />
        <Line icon="day" text={T.goal.day} value={examDay ? formatDate(examDay) : T.goal.noDay} onClick={() => onSheet("goal")} />
        <Line icon="certificate" text={T.certificate.all} value={String(certificates.length)} onClick={() => onSheet("certificates")} />
      </div>
      <div className="el-glass el-set el-rise" style={vars({ "--i": 2 })}>
        <Line icon="premium" text="Premium" value={premiumUntil ? T.premium.until(formatDate(premiumUntil)) : price(PREMIUM_STARS)} onClick={() => onSheet("premium")} />
        <Line icon="exam" text="Mock exam" value={hasOpenMock(mock) ? T.mock.isOpen : mock.tickets ? T.count(mock.tickets) : price(EXTRAS.mock.stars)} onClick={() => onSheet("mock")} />
        <Line icon="freeze" text={T.freeze.title} value={progress.freezes ? T.count(progress.freezes) : price(EXTRAS.freeze.stars)} onClick={() => onSheet("freeze")} />
      </div>
      <div className="el-glass el-set el-rise" style={vars({ "--i": 3 })}>
        <Switch icon="bell" text={T.profile.reminds} isOn={reminds} onChange={onReminds} />
        <Switch
          icon="vibration"
         
          text={T.profile.vibration}
          isOn={vibration}
          onChange={(isOn) => {
            changeDeviceSettings({ vibration: isOn });
            vibrate("tick");
          }}
        />
        <Line icon="help" text={T.help.title} onClick={() => onSheet("help")} />
      </div>
    </main>
  );
}

const Line = ({ icon, text, value, onClick }: { icon: IconName; text: string; value?: ReactNode; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="el-row">
    <i>
      <Icon name={icon} size={19} />
    </i>
    <span className="el-name">{text}</span>
    <span className="el-value el-num">{value}</span>
    <Icon name="next" size={17} />
  </button>
);

const Switch = ({ icon, text, isOn, onChange }: { icon: IconName; text: string; isOn: boolean; onChange: (isOn: boolean) => void }) => (
  <button type="button" role="switch" aria-checked={isOn} onClick={() => onChange(!isOn)} className="el-row">
    <i>
      <Icon name={icon} size={19} />
    </i>
    <span className="el-name">{text}</span>
    <span className="el-switch" />
  </button>
);
