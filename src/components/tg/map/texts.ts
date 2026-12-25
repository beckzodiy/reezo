// All texts of the map in one place, so that another language only needs another copy of this list.

export const M = {
  title: "Kunlik missiyalar",
  map: "Sayohat xaritasi",
  mapText: (missions: number) => `Har bir viloyatda ${missions} ta missiya bor. Istalganini bosib, xaritada ko'ring.`,
  openMap: (region: string) => `${region}. Hududni tanlash`,
  unit: (n: number) => `${n}-bo'lim`,
  count: (done: number, all: number) => `${done}/${all}`,
  missions: (done: number, all: number) => `${done} / ${all} missiya`,
  states: { done: "Yakunlangan", next: "Boshlash", open: "Ochiq", locked: "Qulflangan" },
  isNew: "Yangi",
  you: "Siz shu yerdasiz",
  nextLevel: (name: string, title: string) => `${name} · ${title} darajasiga o'tish`,
  end: "Sayohat shu yerda tugaydi. Butun O'zbekistonni kezib chiqdingiz!",
  endLocked: "Sayohat shu yerda tugaydi. Sizni kutib turibmiz!",
};
