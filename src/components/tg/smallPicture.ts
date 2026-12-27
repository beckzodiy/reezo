/** Goes up when a picture is drawn again: phones and the network keep what lies at an address for a week, see public/_headers */
const EDITIONS: Record<string, number> = { trophy: 2 };

/** The address of a small picture in public/tg. scripts/city/icons.py draws them */
export const getSmallPicture = (name: string) => `/tg/${name}.webp${EDITIONS[name] ? `?v=${EDITIONS[name]}` : ""}`;

/** The small picture of a skill. The one of Listening is called after what it shows */
export const getSkillPicture = (skill: string) => (skill === "listening" ? "headphones" : skill);
