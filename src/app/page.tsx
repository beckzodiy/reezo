import type { Metadata } from "next";
import { Gabarito } from "next/font/google";
import Link from "next/link";
import qrcode from "qrcode-generator";
import { DECKS } from "@/components/tg/cards/memory";
import { REGIONS } from "@/components/tg/map/places";
import { COURSE_LESSONS, LEVELS } from "@/lib/course";
import { DUEL_DAYS, DUEL_PRIZE } from "@/lib/duels";
import { MAX_HEARTS } from "@/lib/hearts";
import { MOCK_FRIENDS, VOICE_KEPT_DAYS } from "@/lib/mock";
import { PREMIUM_PRICE, PREMIUM_STARS } from "@/lib/premium";
import { DAYS_PER_GIFT, FRIENDS_PER_GIFT } from "@/lib/referrals";
import { SCENES, SKILLS } from "@/lib/skills";
import css from "./home.module.css";

const gabarito = Gabarito({ subsets: ["latin", "latin-ext"], variable: "--font-gabarito", display: "swap" });

/** Opens the chat first, so that the bot can write to the student later */
const BOT = "https://t.me/Qooduqbot";
const DESCRIPTION =
  "Qooduq Telegram ichida ochiladigan ilova: A1 dan C1 gacha qisqa darslar, Reading, Listening, Writing va Speaking mashqlari, IELTS mock imtihoni. Boshlash bepul.";

export const metadata: Metadata = {
  metadataBase: new URL("https://qooduq.beckzodiy.com"),
  title: "Qooduq: ingliz tilini Telegramda o'ynab o'rganing",
  description: DESCRIPTION,
  openGraph: {
    title: "Ingliz tilini Telegramda o'ynab o'rganing",
    description: DESCRIPTION,
    siteName: "Qooduq",
    type: "website",
    locale: "uz_UZ",
    url: "/",
    images: [{ url: "/site/share.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

// The numbers come from the app itself, so that this page is right when lessons are added or a price changes

const STEPS = [
  { stop: "done", title: "Botni oching", text: "@Qooduqbot'da Start tugmasini bosing. Hisobingiz o'zi ochiladi, login va parol kerak emas." },
  { stop: "next", title: "Darajangizni tanlang", text: "A1 dan C1 gacha. Adashsangiz, keyin profilda almashtirasiz." },
  { stop: "review-open", title: "Birinchi darsni qiling", text: "5 ta oson mashq. Tugatishingiz bilan birinchi XP'ingizni olasiz." },
];

const LEVEL_ROWS = LEVELS.map(({ name, units }, index) => {
  const regions = REGIONS.filter(({ level }) => level === index);
  return {
    name,
    lessons: units.reduce((sum, unit) => sum + unit.lessons.length, 0),
    picture: regions[Math.min(1, regions.length - 1)].key,
    places: regions.map((region) => region.name).join(", "),
  };
});

const EXERCISES = [
  { picture: "reading", title: "Reading", text: `${SKILLS.reading} ta matn. Bilmagan so'zingizni bossangiz, tarjimasi chiqadi.` },
  { picture: "headphones", title: "Listening", text: `${SKILLS.listening} ta suhbat va savollar.` },
  { picture: "writing", title: "Writing", text: `${SKILLS.writing} ta yozma topshiriq, namuna bilan.` },
  { picture: "speaking", title: "Speaking", text: `${SKILLS.speaking} ta mashq: tinglang, takrorlang, o'zingizni eshiting.` },
  { picture: "flashcards", title: "Flashcards", text: `Darslardagi so'zlar ${DECKS.length} ta kartochka to'plamida.` },
  { picture: "film", title: "Film Dictation", text: `${SCENES} ta sahna: eshitganingizni yozasiz.` },
];

const EXAM_PARTS = [
  ["Listening", "40 savol, audio bir marta"],
  ["Reading", "3 matn, 60 daqiqa"],
  ["Writing", "2 topshiriq, 60 daqiqa"],
  ["Speaking", "3 qism, ovozli javob"],
];

const REASONS = [
  { picture: "flame", title: "Seriya", text: "Har kuni bitta dars seriyani uzaytiradi. Muz qalqoningiz bo'lsa, bir kun qoldirsangiz ham u uzilmaydi." },
  { picture: "tree", title: "Hayot daraxti", text: "Har bir darsdan daraxtingiz o'sadi. Hosilini QCOIN'ga almashtirasiz." },
  { picture: "medal1", title: "Reyting", text: "Haftalik, oylik va umumiy. Hafta har dushanba noldan boshlanadi." },
  {
    picture: "trophy",
    title: "Do'st bilan duel",
    text: `${DUEL_DAYS} kun ichida kim darslardan ko'proq XP yig'sa, o'sha ${DUEL_PRIZE} QCOIN yutadi. Yutqazgan hech narsa yo'qotmaydi.`,
  },
];

const FREE = [
  `Barcha ${COURSE_LESSONS.length} ta missiya`,
  "Reading, Listening, Writing va Speaking mashqlari",
  "Flashcards va Film Dictation",
  "Daraxt, reyting va duel",
  `${MAX_HEARTS} ta yurak: xato bittasini oladi, 4 soatda bittasi qaytadi`,
  `IELTS mock imtihoni, ${MOCK_FRIENDS} ta do'st taklif qilsangiz`,
];
const PREMIUM = [
  "Bepul tarifdagi hamma narsa",
  "Cheksiz yuraklar",
  "IELTS mock imtihoni do'st taklif qilmasdan",
  "Kunlik bonus 2 barobar",
  "Yopiq video darslar kanali",
  "Daraxtning 8 ta yangi turi",
];

const QUESTIONS = [
  ["Ilovani yuklab olish kerakmi?", "Yo'q. Qooduq Telegram ichida ochiladi. Telefoningizda Telegram bo'lsa, yetarli."],
  [
    "Ingliz tilini umuman bilmayman. Bo'ladimi?",
    "Ha. A1 darajasi hello, yes va no so'zlaridan boshlanadi, tushuntirishlar o'zbek tilida.",
  ],
  [
    "Xato qilsam nima bo'ladi?",
    "Yangi darsda har bir xato bitta yurak oladi. Yuraklar tugasa, mashqlar, kartochkalar va o'tilgan darslar baribir ochiq: ularda yurak ketmaydi. Xato qilgan so'zlaringiz alohida mashqda qaytadan so'raladi.",
  ],
  [
    "Bot ko'p yozmaydimi?",
    "Dars eslatmasi kuniga ko'pi bilan bitta keladi. Botga /stop deb yozsangiz, eslatmalar to'xtaydi.",
  ],
  [
    "Yozganlarim va ovozim qayerga boradi?",
    `Writing va Speaking mashqlarida ular telefoningizda qoladi. Faqat IELTS mock imtihonida tekshirish uchun yuboriladi, ovoz yozuvi natijadan ${VOICE_KEPT_DAYS} kun o'tgach o'chiriladi.`,
  ],
  [
    "Mock imtihon balli rasmiymi?",
    "Yo'q, taxminiy. Listening va Reading javoblarini tizim, Writing va Speaking'ni sun'iy intellekt tekshiradi va izoh yozadi.",
  ],
];

/** For those who read this on a computer */
function toPath(text: string): { size: number; path: string } {
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  const size = code.getModuleCount();
  let path = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
  return { size, path };
}
const CODE = toPath(BOT);

/** A real picture of the app, without the empty strip under the buttons of Telegram */
function Phone({ name, about, isFirst }: { name: string; about: string; isFirst?: boolean }) {
  return (
    <div className={css.phone}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/site/${name}.webp`} alt={about} width={600} height={1149} loading={isFirst ? "eager" : "lazy"} />
    </div>
  );
}

function Picture({ src, className, size }: { src: string; className?: string; size?: [number, number] }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={className} width={size?.[0]} height={size?.[1]} loading="lazy" />;
}

const Open = () => (
  <a href={BOT} className={css.button}>
    Telegramda ochish
  </a>
);

export default function Home() {
  return (
    <div className={`${css.page} ${gabarito.variable}`}>
      <header className={css.hero}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/map/home.webp" alt="" className={css.town} width={1440} height={1080} />
        <div className={`${css.wide} ${css.top}`}>
          <span className={css.logo}>QOODUQ</span>
          <Link href="/login" className={css.login}>
            Saytga kirish
          </Link>
        </div>
        <div className={`${css.wide} ${css.first}`}>
          <div className={css.words}>
            <h1>{"Ingliz tilini Telegramda o'ynab o'rganing"}</h1>
            <p>
              {`Qooduq Telegram ichida ochiladi, hech narsa yuklab olinmaydi. A1\u00a0dan C1\u00a0gacha ${COURSE_LESSONS.length} ta qisqa dars, to'rt ko'nikma uchun mashqlar va IELTS mock imtihoni bor.`}
            </p>
            <div className={css.go}>
              <Open />
              <span>Boshlash bepul</span>
            </div>
          </div>
          <div className={css.scene}>
            <Phone name="home" about="Ilovaning asosiy sahifasi: keyingi missiya, duel va mashqlar" isFirst />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bota/hello.webp" alt="Do'ppi kiygan bo'taloq Bo'ta qo'l silkiyapti" className={css.bota} />
          </div>
        </div>
      </header>

      <main className={css.sheet}>
        <section className={`${css.wide} ${css.part}`}>
          <h2>Uch qadamda boshlang</h2>
          <ol className={css.steps}>
            {STEPS.map(({ stop, title, text }) => (
              <li key={stop} className={css.step}>
                <Picture src={`/map/stop-${stop}.webp`} />
                <div>
                  <h3>{title}</h3>
                  <p className={css.soft}>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${css.wide} ${css.part} ${css.pair}`}>
          <Phone name="map" about="Missiyalar xaritasi: Andijondagi yo'l va bajarilgan darslar" />
          <div>
            <h2>{"Darslar xarita bo'ylab ketadi"}</h2>
            <p className={`${css.soft} ${css.lead}`}>
              {"Har bir missiya qisqa dars: yangi so'zlar, gaplar va ularning ovozi. Avval O'zbekiston viloyatlaridan o'tasiz, B2 dan boshlab chet ellarga chiqasiz."}
            </p>
            <ul className={css.levels}>
              {LEVEL_ROWS.map(({ name, lessons, picture, places }) => (
                <li key={name}>
                  <b>{name}</b>
                  <Picture src={`/map/region-${picture}.webp`} size={[304, 224]} />
                  <span>
                    <strong>{lessons} ta missiya</strong>
                    <small>{places}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${css.wide} ${css.part}`}>
          <h2>{"Har bir ko'nikma uchun mashq"}</h2>
          <p className={`${css.soft} ${css.lead}`}>{"Hammasi boshidan ochiq, xato qilsangiz ham yurak ketmaydi."}</p>
          <ul className={css.skills}>
            {EXERCISES.map(({ picture, title, text }) => (
              <li key={picture} className={css.skill}>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
                <Picture src={`/tg/${picture}.webp`} size={[384, 384]} />
              </li>
            ))}
          </ul>
        </section>

        <section className={`${css.wide} ${css.part}`}>
          <div className={css.mock}>
            <div>
              <h2>{"IELTS'ni imtihondan oldin sinab ko'ring"}</h2>
              <p className={css.lead}>
                {"Mock Exam haqiqiy IELTS Academic tartibida o'tadi: o'sha vaqt, tanaffus yo'q. Oxirida har bir bo'lim uchun taxminiy ball, Writing va Speaking uchun izoh ham olasiz."}
              </p>
              <dl className={css.sections}>
                {EXAM_PARTS.map(([name, about]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{about}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Phone name="mock" about="Mock Exam sahifasi: bo'limlar va vaqtlari" />
          </div>
        </section>

        <section className={`${css.wide} ${css.part} ${css.pair}`} data-is-turned>
          <div className={css.phones}>
            <Phone name="tree" about="Hayot daraxti: olma daraxti hosili bilan" />
            <Phone name="rating" about="Haftalik reyting va birinchi uch o'rin" />
          </div>
          <div>
            <h2>Ertaga ham qaytib kelasiz</h2>
            <ul className={css.reasons}>
              {REASONS.map(({ picture, title, text }) => (
                <li key={picture}>
                  <Picture src={`/tg/${picture}.webp`} size={[384, 384]} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${css.wide} ${css.part}`}>
          <h2>{"Bepul o'rganing, xohlasangiz Premium oling"}</h2>
          <div className={css.plans}>
            <div className={css.plan}>
              <h3>Bepul</h3>
              <p className={css.price}>{"0 so'm"}</p>
              <ul>
                {FREE.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
            <div className={css.plan} data-is-gold>
              <h3>Premium</h3>
              <p className={css.price}>{`Oyiga ${PREMIUM_STARS} Stars`}</p>
              <p className={css.soft}>{`Taxminan ${PREMIUM_PRICE}. Stars Telegramning o'zida sotib olinadi.`}</p>
              <ul>
                {PREMIUM.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className={css.note}>
            {`${FRIENDS_PER_GIFT} ta yangi do'st olib kelsangiz, ${DAYS_PER_GIFT} kunlik Premium bepul yoqiladi. Obuna har 30 kunda o'zi yangilanadi, uni Telegram sozlamalarida bekor qilasiz. 18 yoshga to'lmagan bo'lsangiz, avval ota-onangizdan ruxsat oling.`}
          </p>
        </section>

        <section className={`${css.wide} ${css.part}`}>
          <div className={css.questions}>
            <h2>Savollar</h2>
            {QUESTIONS.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <section className={css.night}>
        <Picture src="/map/home-night.webp" className={css.town} size={[1440, 1080]} />
        <div className={`${css.wide} ${css.end}`}>
          <h2>Birinchi dars 5 ta mashqdan iborat</h2>
          <p>Botni oching, Start tugmasini bosing va darajangizni tanlang. Dars shu zahoti boshlanadi.</p>
          <Open />
          <div className={css.scan}>
            <svg viewBox={`0 0 ${CODE.size} ${CODE.size}`} aria-hidden>
              <path d={CODE.path} fill="#16323a" shapeRendering="crispEdges" />
            </svg>
            <span>
              Telefonda ochish uchun
              <br />
              kamerani shu kodga tuting
            </span>
          </div>
        </div>
      </section>

      <footer className={css.foot}>
        <div className={css.wide}>
          <a href={BOT}>@Qooduqbot</a>
          <a href="https://t.me/qooduq">@qooduq kanali</a>
          <a href="https://t.me/addstickers/botaligim_qudooq">{"Bo'ta stikerlari"}</a>
          <a href="tel:+998770280039">+998 77 028 0039</a>
          <Link href="/login">Saytga kirish</Link>
          <p>{"© 2026 Qooduq. Rasmlardagi ismlar va natijalar namuna."}</p>
        </div>
      </footer>
    </div>
  );
}
