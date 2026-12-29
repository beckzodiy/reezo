// Usernames: names by which students find each other. They have nothing to do with the ones of Telegram.
// Shared by the server and the Mini App, so keep it free of server imports.

/** Everybody can have a name from `usual` letters on. Shorter ones belong to Premium. */
export const USERNAME_LENGTH = { min: 4, usual: 6, max: 32 } as const;

export interface OwnUsername {
  name: string;
  /** Everybody has one free name. The others are from before 29 December 2026, when more of them could be bought */
  kind: "free" | "extra" | "special";
  /** Stands next to the student wherever there is only room for one */
  isMain: boolean;
}

/** A student who was found by a username */
export interface FoundStudent {
  publicId: string;
  /** First name only */
  name: string;
  photoUrl: string | null;
  username: string;
  /** Null without Premium */
  badge: string | null;
}

/** A search with fewer letters would show half of the school */
export const SEARCH_FROM = 2;

/** What somebody has typed or pasted, as it is saved */
export const toUsername = (text: string) => text.trim().replace(/^@+/, "").toLowerCase();

/** Names that could be taken for the school itself */
const RESERVED = /qooduq|^admin|_admin|admin$|^(support|yordam|help|info|premium|telegram|moderator|official|rasmiy|soniya|bota|bo_ta|botaloq|direktor|director|qcoin|market|reyting|daraxt|profil|system|root)$/;

/** Words that children should not read. Some are only looked for at the beginning, because they hide in harmless ones */
const RUDE =
  /fuck|porn|nigg|pussy|hitler|xxx|seks|blya[dt]|pizd|xuy|yeban|gandon|pid[ao]r|mudak(?!k)|zalup|shlyux|jalab|qotoq|dalbay|dolbo|haromi|sikish|sikay|siktir|onangni|onengni|(^|_)(sex|shit|bitch|dick|cunt|whore|ebat)|(^|_)(nazi|suka)(_|$)/;

/** Why somebody cannot have this name, or null if it can be asked for. Only the server knows whether it is still free. */
export function getUsernameProblem(name: string, { isPremium, isAdmin }: { isPremium: boolean; isAdmin: boolean }): string | null {
  const { min, usual, max } = USERNAME_LENGTH;
  if (!/^[a-z0-9_]*$/.test(name)) return "Faqat lotin harflari, raqamlar va _ belgisi yoziladi";
  if (!/^[a-z]/.test(name)) return "Username harf bilan boshlanadi";
  if (name.length < (isPremium ? min : usual)) {
    return name.length < min
      ? `Kamida ${isPremium ? min : usual} ta belgi yozing`
      : `${min} va ${usual - 1} belgili username'lar Premium obunachilar uchun`;
  }
  if (name.length > max) return `Ko'pi bilan ${max} ta belgi yoziladi`;
  if (/__|_$/.test(name)) return "_ belgisi oxirida yoki ketma-ket turmaydi";
  if (/(\d_?){7}/.test(name)) return "Telefon raqamini yozmang. Bu xavfsizligingiz uchun";
  if (RUDE.test(name) || (!isAdmin && RESERVED.test(name))) return "Bu username'ni olib bo'lmaydi";
  return null;
}
