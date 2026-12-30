// The tab "Native": speakers whose way of talking students can copy (shadowing). Shared by the server and the Mini App.

/** Premium has to last longer than this. So the short gifts for invitations do not open the talks, but a subscription does */
export const SHORT_PREMIUM_DAYS = 7;

/** The name in `scores` for the sentences that a student has said after the speakers. Every one is a percent, up to 100 */
export const SHADOWING = "shadowing";

/** Men copy the voice of a man more easily, and women that of a woman */
export type Voice = "men" | "women";

export interface Speaker {
  id: string;
  name: string;
  /** Who it is, in Uzbek */
  about: string;
  voice: Voice;
  /** A video on YouTube that may be shown on other sites, from the channel of the speaker, the event or a broadcaster */
  video: string;
}

// The names and their order come from the owner
export const SPEAKERS: Speaker[] = [
  { id: "jim-carrey", name: "Jim Carrey", about: "Aktyor va komik", voice: "men", video: "V80-gPkpH6M" },
  { id: "matthew-mcconaughey", name: "Matthew McConaughey", about: "Aktyor, “Interstellar”", voice: "men", video: "wD2cVhC-63I" },
  { id: "nouman-ali-khan", name: "Nouman Ali Khan", about: "Qur'on va arab tili ustozi", voice: "men", video: "eGEIbpaigIA" },
  { id: "simon-sinek", name: "Simon Sinek", about: "Yozuvchi va notiq", voice: "men", video: "qp0HIF3SfI4" },
  { id: "jordan-peterson", name: "Jordan Peterson", about: "Psixolog va yozuvchi", voice: "men", video: "HvHjhtM8D7w" },
  { id: "david-goggins", name: "David Goggins", about: "Sportchi, sobiq harbiy", voice: "men", video: "mJMwKQSovjo" },
  { id: "steve-harvey", name: "Steve Harvey", about: "Teleboshlovchi va komik", voice: "men", video: "8uPDyzeA1_w" },
  { id: "oprah-winfrey", name: "Oprah Winfrey", about: "Teleboshlovchi", voice: "women", video: "GMWFieBGR7c" },
  { id: "yasmin-mogahed", name: "Yasmin Mogahed", about: "Yozuvchi va notiq", voice: "women", video: "uQ8nMcH0wEY" },
  { id: "jennifer-aniston", name: "Jennifer Aniston", about: "Aktrisa, “Friends”", voice: "women", video: "e1hAV-ZrRpI" },
  { id: "michelle-obama", name: "Michelle Obama", about: "AQShning sobiq birinchi xonimi", voice: "women", video: "zGeab3CDLek" },
  { id: "mel-robbins", name: "Mel Robbins", about: "Yozuvchi va podkast muallifi", voice: "women", video: "4x7MkLDGnu8" },
];
