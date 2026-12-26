// All texts of the film dictation in one place, so that another language only needs another copy of this list.

export const F = {
  title: "Film Dictation",
  about: "Sahnadagi gapni eshiting va eshitganingizni yozing. Bu yerda yurak ketmaydi.",
  scenes: (done: number, all: number) => `${done} / ${all} sahna tayyor`,
  scene: (n: number) => `${n}-sahna`,
  lines: (n: number) => `${n} ta gap`,
  xp: (xp: number) => `Har bir sahna uchun +${xp} XP gacha: qancha ko'p so'z to'g'ri bo'lsa, shuncha ko'p.`,

  play: "Gapni eshitish",
  again: "Yana eshitish",
  slow: "Sekinroq",
  field: "Eshitgan gapingiz",
  placeholder: "Eshitganingizni yozing",
  hint: "Bosh harflar",
  check: "Tekshirish",
  skip: "Eshita olmadim",
  right: (right: number, all: number) => `${all} ta so'zdan ${right} tasi to'g'ri`,

  finished: "Sahna tugadi!",
  script: "Butun suhbat",
  scriptHint: "Gapni bossangiz, o'sha joydan eshitiladi.",
  close: "Tayyor",
  repeat: "Yana bir marta",
};
