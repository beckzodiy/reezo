"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { A } from "@/components/admin/texts";
import { M } from "../mock/texts";
import { T } from "../tests/texts";
import { useClose, useProfileApp, type Screen } from "./context";
import Page from "./Page";
import { HeadButton, Group, LinkRow, SearchField, type TileColor } from "./parts";
import { P, simplify } from "./texts";

type Simple = Exclude<Screen["name"], "student" | "crop" | "username" | "account" | "testEdit" | "testResults" | "testAnswers" | "takeTest" | "mockWork" | "duel" | "talk" | "card">;
type Target = Simple | "badge" | "emoji" | "photo" | "level";
type Entry = [title: string, path: string, icon: string, color: TileColor, target: Target, more?: string];

const ENTRIES: Entry[] = [
  [P.mine.title, P.title, "user", "main", "mine"],
  [P.mine.showTelegram, P.mine.title, "plane", "blue", "mine", "maxfiylik yashirish"],
  [P.premium.emoji, P.title, "smiley", "main", "emoji", "status kayfiyat"],
  [P.premium.badge, P.title, "seal-check", "gold", "badge", "badge"],
  [P.look.title, P.title, "palette", "main", "look"],
  [P.look.color, P.look.title, "palette", "main", "look", "rang"],
  [P.look.pattern, P.look.title, "palette", "main", "look"],
  [P.photo.title, P.title, "camera", "main", "photo", "surat foto avatar"],
  [`${P.editing.first}, ${P.editing.last.toLowerCase()}`, P.editing.title, "identification-card", "main", "edit", "nik"],
  [P.editing.bio, P.editing.title, "identification-card", "main", "edit", "o'zim haqimda"],
  [P.editing.phone, P.editing.title, "phone", "green", "edit", "raqam nomer"],
  [P.usernames.title, P.title, "at", "blue", "usernames", "nik nom foydalanuvchi"],
  [P.find.title, "Reyting", "users", "main", "find", "do'st username topish"],
  [P.qr.title, P.title, "identification-card", "main", "qr", "ulashish havola"],
  [P.premium.title, P.title, "seal-check", "gold", "premium", "obuna stars"],
  [P.invite.title, P.title, "users", "blue", "invite", "do'st referal havola bepul premium sovg'a"],
  [P.level, P.title, "graduation-cap", "main", "level", "a1 a2 b1 b2 c1 english kurs"],
  [P.goal.title, P.title, "target", "red", "goal", "xp reja vazifa"],
  [P.reminders.title, P.title, "bell", "gold", "reminders", "bildirishnoma xabar bot telegram bo'ta"],
  [P.awards.title, P.title, "trophy", "gold", "awards", "yutuqlar"],
  [P.things.title, P.title, "gift", "clay", "things", "buyumlar"],
  [P.sessions.title, P.title, "devices", "grey", "sessions", "qurilmalar chiqish"],
  [P.privacy.title, P.title, "lock", "grey", "privacy", "parol yashirish"],
  [P.sound.title, P.title, "speaker", "grey", "sound"],
  [P.sound.vibration, P.sound.title, "speaker", "grey", "sound"],
  [P.theme.title, P.title, "circle-half", "grey", "theme"],
  [`${P.theme.dark} ko'rinish`, P.theme.title, "circle-half", "grey", "theme", "qorong'i tun dark"],
];

const FOR_TEACHERS: Entry[] = [
  [T.list.title, P.title, "graduation-cap", "clay", "tests", "savol natija o'qituvchi"],
  [M.works.title, P.title, "pencil", "blue", "mockWorks", "mock exam writing speaking baholash"],
];
const FOR_ADMINS: Entry[] = [
  [A.title, P.title, "shield-star", "blue", "admin", "admin premium statistika"],
  [A.names.title, A.title, "tag", "gold", "adminNames", "nom band"],
  [A.videos.title, A.title, "book-open", "clay", "adminVideos", "kanal havola premium"],
  [A.talks.title, A.title, "chat", "main", "adminTalks", "chat shikoyat speaker"],
  [A.newYear.title, A.title, "snowflake", "red", "adminNewYear", "qor chiroqlar bayram"],
];

/** Finds a setting by its name. */
export default function SearchScreen() {
  const { me, game, isPremium, open, openPanel, choosePhoto, askLevel } = useProfileApp();
  const close = useClose();
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  // At once, because iPhones show the keyboard only as an answer to a tap
  useLayoutEffect(() => field.current?.focus({ preventScroll: true }), []);

  const sought = simplify(query.trim());
  const found = ENTRIES.concat(me.canTeach ? FOR_TEACHERS : [], me.isAdmin ? FOR_ADMINS : []).filter(
    ([title, , , , target, more]) => (target !== "things" || game.hasThings) && simplify(`${title} ${more ?? ""}`).includes(sought)
  );

  const go = (target: Target) => {
    if (target === "badge" || target === "emoji") return openPanel(target);
    if (target === "photo") return choosePhoto();
    if (target === "level") return askLevel();
    open({ name: target === "look" && !isPremium ? "premium" : target });
  };

  return (
    <Page
      // The field takes the place of the title
      left={<SearchField inputRef={field} value={query} label={P.search} onChange={setQuery} className="pf-solid !mx-0 h-11 min-w-0 !flex-1 !bg-[var(--pf-panel)] !px-3.5" />}
      title={null}
      right={<HeadButton onClick={close}>{P.cancel}</HeadButton>}
    >
      {found.length > 0 ? (
        <Group title={sought ? P.finder.results : P.finder.all}>
          {found.map(([title, path, icon, color, target]) => (
            <LinkRow key={title} icon={icon} color={color} label={title} sub={path} onClick={() => go(target)} />
          ))}
        </Group>
      ) : (
        <p className="px-8 py-10 text-center text-[var(--pf-soft)]">{P.nothingFound}</p>
      )}
    </Page>
  );
}
