// Texts to read, from easy to hard. Every word has its meaning in dictionary.ts, and public/skills has a
// recording of each text. After a change, delete its old recording first: uv run scripts/record-course.py

import { match, no, pick, yes, type Question, type Topic } from "./types";

export interface Reading extends Topic {
  /** One string for each paragraph */
  text: string[];
  questions: Question[];
}

export const READING: Reading[] = [
  {
    title: "Ali and His Cat",
    uz: "Ali va uning mushugi",
    emoji: "🐱",
    level: 1,
    text: [
      "This is Ali. He is ten years old. Ali has a cat. The cat is small and white. Its name is Snow.",
      "Snow likes milk and fish. It sleeps on Ali's bed. In the morning, Snow wakes up first. Then it wakes up Ali!",
      "Ali loves his cat. They play every day after school.",
    ],
    questions: [
      pick("Alining mushugi qanaqa rangda?", ["white", "black", "red"], "The cat is small and white."),
      yes("Ali is ten years old.", "He is ten years old."),
      pick("Mushuk qayerda uxlaydi?", ["on Ali's bed", "under the tree", "in the school"], "It sleeps on Ali's bed."),
      no("In the morning, Ali wakes up first.", "In the morning, Snow wakes up first."),
      match({ milk: "sut", fish: "baliq", bed: "karavot", small: "kichkina", "wake up": "uyg'onmoq" }),
    ],
  },
  {
    title: "My School Day",
    uz: "Maktabdagi kunim",
    emoji: "🏫",
    level: 1,
    text: [
      "My name is Laylo. I am eleven. My school is big. I walk to school with my brother.",
      "We have four lessons every day. My favorite lesson is English. Our teacher is kind and funny. We read, write and sing songs.",
      "I go home at one o'clock. I eat soup and bread. Then I do my homework. In the evening I read a book.",
    ],
    questions: [
      pick("Laylo maktabga kim bilan boradi?", ["with her brother", "with her mother", "with her friend"], "I walk to school with my brother."),
      pick("Uning sevimli darsi qaysi?", ["English", "math", "music"], "My favorite lesson is English."),
      no("Laylo has five lessons every day.", "We have four lessons every day."),
      yes("The teacher is funny.", "Our teacher is kind and funny."),
      pick("Laylo kechqurun nima qiladi?", ["reads a book", "watches TV", "plays football"], "In the evening I read a book."),
      match({ lesson: "dars", homework: "uy vazifasi", walk: "piyoda yurmoq", sing: "kuylamoq", funny: "quvnoq" }),
    ],
  },
  {
    title: "At the Bazaar",
    uz: "Bozorda",
    emoji: "🍉",
    level: 1,
    text: [
      "It is Sunday. Laylo and her father are at the bazaar. It is big and busy. There are many people here.",
      "Father buys tomatoes, bread and apples. Laylo wants a watermelon. “Which one is good?” she asks.",
      "Father knocks on a big green watermelon. “This one!” he says. The watermelon is very heavy. At home they cut it. It is red and sweet!",
    ],
    questions: [
      pick("Bugun haftaning qaysi kuni?", ["Sunday", "Monday", "Friday"], "It is Sunday."),
      pick("Laylo nima xohlaydi?", ["a watermelon", "ice cream", "a red bag"], "Laylo wants a watermelon."),
      no("The bazaar is small and quiet.", "It is big and busy."),
      yes("The watermelon is heavy.", "The watermelon is very heavy."),
      pick("Tarvuzning ichi qanaqa ekan?", ["red and sweet", "green and small", "white and cold"], "It is red and sweet!"),
      match({ buy: "sotib olmoq", heavy: "og'ir", sweet: "shirin", people: "odamlar", cut: "kesmoq" }),
    ],
  },
  {
    title: "The Lost Key",
    uz: "Yo'qolgan kalit",
    emoji: "🔑",
    level: 2,
    text: [
      "Ali comes home from school. He is hungry. He looks for his key in his bag. He finds his books, his pens and an old apple, but there is no key. Oh no!",
      "Nobody is at home. His mother is at work, and his sister is at the library. It is cold outside, and Ali does not have a phone.",
      "Then he sees his neighbor, Aunt Karima. “Come in, Ali!” she says. She gives him hot tea and fresh bread. Ali calls his mother from her phone.",
      "“Look in your coat pocket,” says his mother. Ali puts his hand in the pocket. The key is there! Ali and Aunt Karima laugh.",
    ],
    questions: [
      pick("What does Ali look for?", ["his key", "his phone", "his book"], "He looks for his key in his bag."),
      pick("Where is his mother?", ["at work", "at home", "at the library"], "His mother is at work, and his sister is at the library."),
      no("It is hot outside.", "It is cold outside, and Ali does not have a phone."),
      pick("What does Aunt Karima give Ali?", ["tea and bread", "soup and rice", "milk and cake"], "She gives him hot tea and fresh bread."),
      pick("Where is the key?", ["in his coat", "in his bag", "at school"], "Ali puts his hand in the pocket. The key is there!"),
      match({ key: "kalit", neighbor: "qo'shni", pocket: "cho'ntak", hungry: "och", laugh: "kulmoq" }),
    ],
  },
  {
    title: "A Trip to Samarkand",
    uz: "Samarqandga sayohat",
    emoji: "🕌",
    level: 2,
    text: [
      "Last week our class went to Samarkand. We went by train. The train was very fast, and we looked at the fields and mountains from the window.",
      "First, we visited Registan Square. It has three big old buildings with beautiful blue tiles. Our guide told us about Ulugh Beg. He was a ruler and a scientist. He loved the stars and studied the sky.",
      "At lunch we ate Samarkand bread. It is round, heavy and very tasty. I bought one for my grandmother. It was a wonderful day, and I want to go there again.",
    ],
    questions: [
      pick("How did the class go to Samarkand?", ["by train", "by bus", "by plane"], "We went by train."),
      yes("Registan Square has three big buildings.", "It has three big old buildings with beautiful blue tiles."),
      pick("What did Ulugh Beg study?", ["the sky", "the mountains", "the trains"], "He loved the stars and studied the sky."),
      pick("Who is the bread for?", ["for the grandmother", "for the teacher", "for the guide"], "I bought one for my grandmother."),
      no("The student does not want to go there again.", "It was a wonderful day, and I want to go there again."),
      match({ train: "poyezd", mountain: "tog'", sky: "osmon", star: "yulduz", round: "dumaloq" }),
    ],
  },
  {
    title: "Navruz",
    uz: "Navro'z",
    emoji: "🌱",
    level: 2,
    text: [
      "Navruz is a spring holiday. In Uzbekistan it is on the twenty-first of March. At this time, day and night are equal.",
      "Before Navruz, people clean their homes and streets. They plant trees and flowers. Families and neighbors cook sumalak together in a very big pot. They make it from young wheat, and they cook it all night. Somebody must always stir it!",
      "On the holiday people wear beautiful clothes. They visit their parents and friends, sing songs and dance. Children play outside and fly kites. The word Navruz means “new day”.",
    ],
    questions: [
      pick("When is Navruz?", ["in spring", "in summer", "in winter"], "Navruz is a spring holiday."),
      pick("What do people cook in a big pot?", ["sumalak", "soup", "rice"], "Families and neighbors cook sumalak together in a very big pot."),
      no("They cook it for one hour.", "They make it from young wheat, and they cook it all night."),
      yes("People plant trees before Navruz.", "They plant trees and flowers."),
      pick("What does the word Navruz mean?", ["new day", "big pot", "young tree"], "The word Navruz means “new day”."),
      match({ spring: "bahor", holiday: "bayram", clothes: "kiyim", plant: "ekmoq", fly: "uchirmoq" }),
    ],
  },
  {
    title: "The Honest Boy",
    uz: "Halol bola",
    emoji: "👛",
    level: 3,
    text: [
      "Jasur was twelve years old. One winter evening he was on his way home. It was dark and cold. Suddenly he saw something black on the ground. It was a wallet.",
      "Jasur opened it. There was a lot of money inside, and a small photo of a little girl. “I can buy a new bicycle with this money,” he thought. He wanted a bicycle very much.",
      "Then he looked at the photo again. “Somebody needs this money,” he said. He found a phone number in the wallet and called it.",
      "Ten minutes later an old man came. “Thank you, my boy!” he said. “My granddaughter is ill. This money is for her medicine.”",
      "Jasur went home without a bicycle, but he was very happy.",
    ],
    questions: [
      pick("What did Jasur find?", ["a wallet", "a bicycle", "a phone"], "It was a wallet."),
      no("It was a warm summer day.", "One winter evening he was on his way home."),
      pick("What did Jasur want to buy?", ["a bicycle", "medicine", "a wallet"], "He wanted a bicycle very much."),
      pick("How did he find the owner?", ["He called a phone number.", "He asked a little girl.", "He went to a shop."], "He found a phone number in the wallet and called it."),
      pick("What was the money for?", ["medicine", "a photo", "a trip"], "This money is for her medicine."),
      match({ wallet: "hamyon", ground: "yer", money: "pul", ill: "kasal", winter: "qish" }),
    ],
  },
  {
    title: "Why Do We Sleep?",
    uz: "Nega uxlaymiz?",
    emoji: "😴",
    level: 3,
    text: [
      "Every night we close our eyes and go to sleep. We sleep for about one third of our life. But why do we need it?",
      "When we sleep, our body rests. Children also grow at night. Sleep helps us to fight illness, too.",
      "The brain does not stop at night. It works hard! It sorts the things that we learned during the day, and it saves the important ones. So learn new English words in the evening and sleep well. In the morning you will remember them better.",
      "How much sleep do we need? Children from six to twelve need nine to twelve hours. Teenagers need eight to ten hours.",
      "A phone in bed is not a good idea. Its bright light tells the brain: “It is still day!” Put your phone away one hour before bed, and you will sleep much better.",
    ],
    questions: [
      pick("What does the brain do at night?", ["It saves important things.", "It stops.", "It only rests."], "It sorts the things that we learned during the day, and it saves the important ones."),
      yes("Children grow at night.", "Children also grow at night."),
      pick("How much sleep does a ten-year-old child need?", ["nine to twelve hours", "seven hours", "five to six hours"], "Children from six to twelve need nine to twelve hours."),
      no("A phone in bed helps us to sleep.", "A phone in bed is not a good idea."),
      pick("When is it good to learn new words?", ["in the evening", "at lunch", "at school only"], "So learn new English words in the evening and sleep well."),
      match({ brain: "miya", body: "tana", light: "yorug'lik", remember: "eslab qolmoq", important: "muhim" }),
    ],
  },
];
