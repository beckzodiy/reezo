// The exam: reading, listening and writing against the clock. The recording of the conversation is public/skills/exam.mp3.
// After a change of the conversation, delete it first: uv run scripts/record-course.py

import type { Conversation } from "./listening";
import { no, pick, yes, type Question } from "./types";
import type { WritingTask } from "./writing";

/** Minutes for all three parts together */
export const EXAM_MINUTES = 15;

export const EXAM_READING: { title: string; text: string[]; questions: Question[] } = {
  title: "The Aral Sea",
  text: [
    "Seventy years ago, the Aral Sea was one of the biggest lakes in the world. People caught a lot of fish there, and ships carried it to the towns.",
    "Then people took more and more water from the rivers for their cotton fields. The lake got smaller every year. Today there is sand where there was water, and old ships stand in the desert.",
    "Now people are helping the land. Every year they plant millions of young trees there. These trees are called saxaul, and they need very little water. They hold the sand, so the wind cannot carry it to the towns.",
    "Many students help, too. In winter they go to the desert and plant trees with their own hands. “It is cold, and the work is hard,” says one girl, “but our trees will live longer than we will.”",
  ],
  questions: [
    pick("What was the Aral Sea seventy years ago?", ["a very big lake", "a desert", "a small river"], "Seventy years ago, the Aral Sea was one of the biggest lakes in the world."),
    pick("Why did the lake get smaller?", ["People took water for their fields.", "People caught too much fish.", "The ships were too big."], "Then people took more and more water from the rivers for their cotton fields."),
    pick("What stands in the desert today?", ["old ships", "new towns", "cotton fields"], "Today there is sand where there was water, and old ships stand in the desert."),
    no("Saxaul trees need a lot of water.", "These trees are called saxaul, and they need very little water."),
    pick("How do the trees help?", ["They hold the sand.", "They give fruit.", "They bring rain."], "They hold the sand, so the wind cannot carry it to the towns."),
    pick("When do the students plant trees?", ["in winter", "in spring", "in summer"], "In winter they go to the desert and plant trees with their own hands."),
  ],
};

export const EXAM_LISTENING: Conversation = {
  voices: { Clerk: "woman", Traveler: "man" },
  lines: [
    ["Clerk", "Good morning! Can I help you?", "Xayrli tong! Sizga yordam bera olamanmi?"],
    ["Traveler", "Good morning! Two tickets to Bukhara, please.", "Xayrli tong! Buxoroga ikkita chipta, iltimos."],
    ["Clerk", "For today or for tomorrow?", "Bugungami yoki ertagami?"],
    ["Traveler", "For tomorrow. What time does the train leave?", "Ertaga. Poyezd soat nechada jo'naydi?"],
    ["Clerk", "There are two trains. The first one leaves at half past seven in the morning, and the second one at three in the afternoon.", "Ikkita poyezd bor. Birinchisi ertalab yetti yarimda, ikkinchisi tushdan keyin soat uchda jo'naydi."],
    ["Traveler", "The morning train, please. How long does the trip take?", "Ertalabkisi, iltimos. Yo'l qancha vaqt oladi?"],
    ["Clerk", "About four hours. Would you like seats next to the window?", "Taxminan to'rt soat. Deraza yonidagi joylarni xohlaysizmi?"],
    ["Traveler", "Yes, please. My son loves to look at the mountains.", "Ha, iltimos. O'g'lim tog'larga qarashni yaxshi ko'radi."],
    ["Clerk", "Here are your tickets. The train leaves from platform two. Please be here at seven o'clock.", "Mana chiptalaringiz. Poyezd ikkinchi platformadan jo'naydi. Soat yettida shu yerda bo'ling."],
    ["Traveler", "Thank you very much. Goodbye!", "Katta rahmat. Xayr!"],
  ],
  questions: [
    pick("How many tickets does the man buy?", ["two", "one", "three"], "Two tickets to Bukhara, please."),
    pick("When do they travel?", ["tomorrow", "today", "next week"], "For tomorrow."),
    pick("When does their train leave?", ["at half past seven", "at half past eight", "at three o'clock"], "The first one leaves at half past seven in the morning, and the second one at three in the afternoon."),
    pick("How long does the trip take?", ["about four hours", "about two hours", "about seven hours"], "About four hours."),
    pick("Who travels with the man?", ["his son", "his wife", "his friend"], "My son loves to look at the mountains."),
    yes("The train leaves from platform two.", "The train leaves from platform two."),
  ],
};

export const EXAM_WRITING: WritingTask = {
  points: ["Yozgi ta'tilda qayerga bordingiz?", "Kim bilan bordingiz?", "Nima qildingiz va sizga nima yoqdi?"],
  least: 30,
  model: "Last summer I went to my grandparents' village with my sister. The village is near a river, so we swam every day. We helped my grandfather in the garden and ate sweet melons. In the evening my grandmother told us old stories. I liked the stories best. It was a wonderful summer!",
};
