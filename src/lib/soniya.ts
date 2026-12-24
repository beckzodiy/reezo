// What Soniya says aloud: simple English, shown together with its Uzbek meaning.
// scripts/record-course.py records the lines into public/soniya.

export interface Line {
  en: string;
  uz: string;
}

export const LINES = {
  hello: { en: "Hi! I'm Soniya!", uz: "Salom! Men Soniyaman!" },
  tickTock: { en: "Tick tock! Time to learn!", uz: "Tik-tak! O'rganish vaqti!" },
  youCan: { en: "You can do it!", uz: "Siz buni uddalaysiz!" },
  letsGo: { en: "Let's go!", uz: "Qani, ketdik!" },
  five: { en: "Five in a row! Amazing!", uz: "Ketma-ket beshta! Ajoyib!" },
  ten: { en: "Ten in a row! You are a star!", uz: "Ketma-ket o'nta! Siz yulduzsiz!" },
  done: { en: "Lesson complete! Great job!", uz: "Dars yakunlandi! Barakalla!" },
  perfect: { en: "Perfect! No mistakes!", uz: "A'lo! Bironta ham xato yo'q!" },
  streak: { en: "Let's keep your streak!", uz: "Keling, seriyangizni saqlaymiz!" },
  goal: { en: "You reached your goal!", uz: "Maqsadingizga yetdingiz!" },
  mistakes: { en: "Let's fix your mistakes!", uz: "Keling, xatolarni tuzatamiz!" },
  reward: { en: "Wow! A new reward!", uz: "Voy! Yangi mukofot!" },
  noHearts: { en: "Oh no! No more hearts!", uz: "Voy! Yuraklar tugadi!" },
  treeGrows: { en: "Look! Your tree is growing!", uz: "Qarang! Daraxtingiz o'syapti!" },
  treeHappy: { en: "Thank you! Your tree is happy!", uz: "Rahmat! Daraxtingiz xursand!" },
  treeLives: { en: "Hooray! Your tree is alive!", uz: "Ura! Daraxtingiz tirildi!" },
  treeThirsty: { en: "Your tree is thirsty!", uz: "Daraxtingiz chanqadi!" },
  treeDead: { en: "Oh no! Let's save your tree!", uz: "Voy! Keling, daraxtni qutqaramiz!" },
} satisfies Record<string, Line>;

export type LineId = keyof typeof LINES;
