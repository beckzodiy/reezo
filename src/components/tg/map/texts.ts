// All texts of the map in one place, so that another language only needs another copy of this list.

export const M = {
  title: "Kunlik missiyalar",
  map: "Sayohat xaritasi",
  mapText: "Istalgan joyni bosib, xaritada ko'ring.",
  openMap: (level: string, region: string, missions: string) => `${level} daraja, ${region}, ${missions}. Hududni tanlash`,
  changeLevel: "Darajani o'zgartirish",
  unit: (n: number) => `${n}-bo'lim`,
  count: (done: number, all: number) => `${done}/${all}`,
  missions: (done: number, all: number) => `${done} / ${all} missiya`,
  states: { done: "Yakunlangan", next: "Boshlash", open: "Ochiq", locked: "Qulflangan" },
  isNew: "Yangi",
  you: "Siz shu yerdasiz",
  nextLevel: (name: string, title: string) => `${name} · ${title} darajasiga o'tish`,
  nextLocked: (name: string, title: string) => `Bu daraja shu yerda tugaydi.\nKeyingisi: ${name} · ${title}`,
  end: "Sayohat shu yerda tugaydi. O'zbekistonni ham, dunyoni ham kezib chiqdingiz!",
  endLocked: "Sayohat shu yerda tugaydi. Sizni kutib turibmiz!",
};
