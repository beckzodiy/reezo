// Conversations to listen to, from easy to hard. public/skills has a recording of each.
// After a change, delete its old recording first: uv run scripts/record-course.py

import { match, no, pick, yes, type Question, type Topic } from "./types";

export type VoiceKind = "woman" | "man" | "girl" | "boy";

export interface Conversation {
  /** Who speaks, and with what kind of voice */
  voices: Record<string, VoiceKind>;
  /** Name, what is said, and its meaning */
  lines: [name: string, en: string, uz: string][];
  questions: Question[];
}

export const LISTENING: (Topic & Conversation)[] = [
  {
    title: "A New Student",
    uz: "Yangi o'quvchi",
    emoji: "👋",
    level: 1,
    voices: { Laylo: "girl", Ali: "boy" },
    lines: [
      ["Laylo", "Hello! My name is Laylo. What is your name?", "Salom! Mening ismim Laylo. Sizning ismingiz nima?"],
      ["Ali", "Hi, Laylo! I am Ali.", "Salom, Laylo! Men Aliman."],
      ["Laylo", "How old are you, Ali?", "Necha yoshdasiz, Ali?"],
      ["Ali", "I am ten. And you?", "O'n yoshdaman. Siz-chi?"],
      ["Laylo", "I am eleven. Are you a new student?", "O'n bir yoshdaman. Siz yangi o'quvchimisiz?"],
      ["Ali", "Yes, I am. This is my first day.", "Ha. Bugun birinchi kunim."],
      ["Laylo", "Welcome! Our teacher is very kind.", "Xush kelibsiz! O'qituvchimiz juda mehribon."],
    ],
    questions: [
      pick("Ali necha yoshda?", ["ten", "eleven", "twelve"], "I am ten. And you?"),
      yes("Ali is a new student.", "Yes, I am. This is my first day."),
      no("Laylo is ten years old.", "I am eleven."),
      pick("O'qituvchi qanaqa ekan?", ["very kind", "very young", "very funny"], "Our teacher is very kind."),
    ],
  },
  {
    title: "In the Café",
    uz: "Kafeda",
    emoji: "☕",
    level: 1,
    voices: { Waiter: "man", Madina: "girl" },
    lines: [
      ["Waiter", "Good afternoon! What would you like?", "Xayrli kun! Nima buyurasiz?"],
      ["Madina", "Hello! I would like a cup of tea, please.", "Salom! Bir piyola choy, iltimos."],
      ["Waiter", "Black tea or green tea?", "Qora choymi yoki ko'k choymi?"],
      ["Madina", "Green tea, please. And a piece of chocolate cake.", "Ko'k choy, iltimos. Va bir bo'lak shokoladli tort."],
      ["Waiter", "Of course. Anything else?", "Albatta. Yana biror narsa kerakmi?"],
      ["Madina", "No, thank you. How much is it?", "Yo'q, rahmat. Qancha bo'ldi?"],
      ["Waiter", "Twenty thousand soums, please.", "Yigirma ming so'm."],
      ["Madina", "Here you are.", "Mana, marhamat."],
      ["Waiter", "Thank you! Enjoy your tea!", "Rahmat! Yoqimli ishtaha!"],
    ],
    questions: [
      pick("Madina qanaqa choy oladi?", ["green tea", "black tea", "tea with milk"], "Green tea, please."),
      pick("U yana nima oladi?", ["chocolate cake", "ice cream", "apple juice"], "And a piece of chocolate cake."),
      pick("Hammasi qancha turadi?", ["20,000 soums", "12,000 soums", "30,000 soums"], "Twenty thousand soums, please."),
      match({ "black tea": "qora choy", "green tea": "ko'k choy", "a cup": "piyola", "a piece": "bir bo'lak", "How much is it?": "Qancha turadi?" }),
    ],
  },
  {
    title: "Where Is My Phone?",
    uz: "Telefonim qayerda?",
    emoji: "📱",
    level: 1,
    voices: { Timur: "boy", Mom: "woman" },
    lines: [
      ["Timur", "Mom, where is my phone?", "Oyi, telefonim qayerda?"],
      ["Mom", "Is it on your desk?", "Stolingning ustida emasmi?"],
      ["Timur", "No, it isn't. And it isn't in my bag.", "Yo'q. Sumkamda ham yo'q."],
      ["Mom", "Look under your bed.", "Karavotingning tagiga qara."],
      ["Timur", "Only my shoes and the cat are here!", "Bu yerda faqat poyabzalim va mushuk bor!"],
      ["Mom", "Then look in the kitchen.", "Unda oshxonani qara."],
      ["Timur", "Yes! It is on the fridge. Thank you, Mom!", "Ha! Muzlatkichning ustida ekan. Rahmat, oyi!"],
      ["Mom", "You're welcome. Now do your homework!", "Arzimaydi. Endi uy vazifangni qil!"],
    ],
    questions: [
      pick("Telefon qayerda ekan?", ["on the fridge", "under the bed", "in the bag"], "Yes! It is on the fridge."),
      pick("Karavotning tagida nima bor?", ["shoes and a cat", "a phone", "books and pens"], "Only my shoes and the cat are here!"),
      no("The phone is on the desk.", "No, it isn't."),
      pick("Oxirida oyisi nima deydi?", ["Do your homework!", "Go to sleep!", "Drink your milk!"], "Now do your homework!"),
    ],
  },
  {
    title: "Let's Go to the Cinema",
    uz: "Kinoga boramiz",
    emoji: "🎬",
    level: 2,
    voices: { Madina: "girl", Jasur: "boy" },
    lines: [
      ["Madina", "Hi, Jasur! Are you free on Saturday?", "Salom, Jasur! Shanba kuni bo'shmisan?"],
      ["Jasur", "Hi, Madina! Yes, I am. Why?", "Salom, Madina! Ha, bo'shman. Nima edi?"],
      ["Madina", "There is a new film about space. Let's go to the cinema!", "Kosmos haqida yangi film chiqibdi. Kinoga boramiz!"],
      ["Jasur", "Great idea! What time does it start?", "Zo'r fikr! Soat nechada boshlanadi?"],
      ["Madina", "It starts at half past four.", "Soat to'rt yarimda boshlanadi."],
      ["Jasur", "Then let's meet at four o'clock near the metro.", "Unda soat to'rtda metro yonida uchrashamiz."],
      ["Madina", "OK. Bring some water, please.", "Xo'p. Suv olib kel, iltimos."],
      ["Jasur", "No problem. See you on Saturday!", "Muammo yo'q. Shanba kuni ko'rishamiz!"],
    ],
    questions: [
      pick("When do they go to the cinema?", ["on Saturday", "on Sunday", "on Friday"], "Are you free on Saturday?"),
      pick("What is the film about?", ["space", "animals", "sport"], "There is a new film about space."),
      pick("What time does the film start?", ["at half past four", "at four o'clock", "at half past five"], "It starts at half past four."),
      pick("Where do they meet?", ["near the metro", "at school", "near the park"], "Then let's meet at four o'clock near the metro."),
    ],
  },
  {
    title: "The Weather Today",
    uz: "Bugungi ob-havo",
    emoji: "🌦️",
    level: 2,
    voices: { Reporter: "woman" },
    lines: [
      ["Reporter", "Good morning! Here is the weather for today.", "Xayrli tong! Bugungi ob-havo bilan tanishing."],
      ["Reporter", "In Tashkent it is sunny and warm, twenty-five degrees.", "Toshkentda havo quyoshli va iliq, yigirma besh daraja."],
      ["Reporter", "In Samarkand it is cloudy, but there is no rain.", "Samarqandda havo bulutli, lekin yomg'ir yo'q."],
      ["Reporter", "In Nukus it is very windy, so please close your windows.", "Nukusda kuchli shamol, shuning uchun derazalarni yoping."],
      ["Reporter", "Tomorrow it will rain in all our cities.", "Ertaga hamma shaharlarimizda yomg'ir yog'adi."],
      ["Reporter", "Don't forget your umbrella!", "Soyabonni unutmang!"],
    ],
    questions: [
      pick("What is the weather like in Tashkent?", ["sunny and warm", "cloudy", "windy"], "In Tashkent it is sunny and warm, twenty-five degrees."),
      pick("Where is it windy?", ["in Nukus", "in Samarkand", "in Tashkent"], "In Nukus it is very windy, so please close your windows."),
      no("It is raining in Samarkand today.", "In Samarkand it is cloudy, but there is no rain."),
      pick("What do you need tomorrow?", ["an umbrella", "a hat", "a bicycle"], "Don't forget your umbrella!"),
      match({ sunny: "quyoshli", cloudy: "bulutli", windy: "shamolli", rain: "yomg'ir", tomorrow: "ertaga" }),
    ],
  },
  {
    title: "At the Doctor's",
    uz: "Shifokor qabulida",
    emoji: "🩺",
    level: 2,
    voices: { Doctor: "woman", Timur: "boy" },
    lines: [
      ["Doctor", "Good morning! What's the matter?", "Xayrli tong! Nima bezovta qilyapti?"],
      ["Timur", "Good morning, doctor. I have a headache, and my throat hurts.", "Xayrli tong, doktor. Boshim va tomog'im og'riyapti."],
      ["Doctor", "When did it start?", "Qachon boshlandi?"],
      ["Timur", "Yesterday evening.", "Kecha kechqurun."],
      ["Doctor", "Open your mouth, please. Yes, your throat is red.", "Og'zingizni oching. Ha, tomog'ingiz qizarib ketibdi."],
      ["Timur", "Can I go to school tomorrow?", "Ertaga maktabga borsam bo'ladimi?"],
      ["Doctor", "No. Stay at home for three days, and drink warm tea with honey.", "Yo'q. Uch kun uyda bo'ling va asal bilan iliq choy iching."],
      ["Timur", "And can I eat ice cream?", "Muzqaymoq yesam-chi, bo'ladimi?"],
      ["Doctor", "No ice cream this week!", "Bu hafta muzqaymoq mumkin emas!"],
    ],
    questions: [
      pick("What hurts?", ["his head and his throat", "his hand", "his leg"], "I have a headache, and my throat hurts."),
      pick("When did it start?", ["yesterday evening", "this morning", "last week"], "Yesterday evening."),
      pick("How many days must he stay at home?", ["three", "two", "five"], "Stay at home for three days, and drink warm tea with honey."),
      no("He can eat ice cream this week.", "No ice cream this week!"),
    ],
  },
  {
    title: "The Way to the Museum",
    uz: "Muzeyga yo'l",
    emoji: "🗺️",
    level: 3,
    voices: { Tourist: "woman", Jasur: "boy" },
    lines: [
      ["Tourist", "Excuse me, can you help me? I am looking for the museum.", "Kechirasiz, yordam bera olasizmi? Muzeyni qidiryapman."],
      ["Jasur", "Of course. Go straight to the traffic lights, and then turn left.", "Albatta. Svetoforgacha to'g'ri boring, keyin chapga buriling."],
      ["Tourist", "Straight, and then left. OK.", "To'g'ri, keyin chapga. Tushunarli."],
      ["Jasur", "You will see a big park on your right.", "O'ng tomonda katta parkni ko'rasiz."],
      ["Tourist", "Is the museum in the park?", "Muzey parkning ichidami?"],
      ["Jasur", "No, it is opposite the park, next to the bank.", "Yo'q, parkning qarshisida, bankning yonida."],
      ["Tourist", "Is it far? Can I walk?", "Uzoqmi? Piyoda borsa bo'ladimi?"],
      ["Jasur", "Yes, it takes about ten minutes. But hurry up! The museum closes at five.", "Ha, taxminan o'n daqiqalik yo'l. Lekin shoshiling! Muzey soat beshda yopiladi."],
      ["Tourist", "Thank you! You speak English very well.", "Rahmat! Siz inglizcha juda yaxshi gapirasiz."],
      ["Jasur", "Thank you! I practice every day.", "Rahmat! Men har kuni mashq qilaman."],
    ],
    questions: [
      pick("What is the woman looking for?", ["the museum", "the bank", "the park"], "I am looking for the museum."),
      pick("Where must she turn left?", ["at the traffic lights", "at the bank", "at the park"], "Go straight to the traffic lights, and then turn left."),
      pick("Where is the museum?", ["next to the bank", "in the park", "behind the school"], "No, it is opposite the park, next to the bank."),
      pick("When does the museum close?", ["at five", "at ten", "at nine"], "The museum closes at five."),
      yes("Jasur practices English every day.", "I practice every day."),
    ],
  },
  {
    title: "The Young Champion",
    uz: "Yosh chempion",
    emoji: "🏆",
    level: 3,
    voices: { Reporter: "man", Madina: "girl" },
    lines: [
      ["Reporter", "Hello, Madina! You are the new chess champion of our city. Congratulations!", "Salom, Madina! Siz shahrimizning shaxmat bo'yicha yangi chempionisiz. Tabriklayman!"],
      ["Madina", "Thank you! I am so happy.", "Rahmat! Juda xursandman."],
      ["Reporter", "When did you start to play chess?", "Shaxmat o'ynashni qachon boshlagansiz?"],
      ["Madina", "I started when I was six. My grandfather taught me.", "Olti yoshimda boshlaganman. Menga bobom o'rgatgan."],
      ["Reporter", "How often do you practice?", "Qanchalik tez-tez mashq qilasiz?"],
      ["Madina", "Two hours a day, but not on Sundays. On Sundays I ride my bicycle.", "Kuniga ikki soat, lekin yakshanba kunlari emas. Yakshanbada velosiped haydayman."],
      ["Reporter", "What do you do after you lose a game?", "O'yinda yutqazsangiz, nima qilasiz?"],
      ["Madina", "In the past I cried. Now I look at my mistakes and learn from them.", "Avvallari yig'lardim. Endi xatolarimni ko'rib chiqaman va ulardan o'rganaman."],
      ["Reporter", "And what is your dream?", "Orzuyingiz nima?"],
      ["Madina", "I want to teach other girls to play chess.", "Boshqa qizlarga ham shaxmat o'rgatmoqchiman."],
    ],
    questions: [
      pick("Who taught Madina to play chess?", ["her grandfather", "her teacher", "her brother"], "My grandfather taught me."),
      no("She started to play when she was ten.", "I started when I was six."),
      pick("What does she do on Sundays?", ["She rides her bicycle.", "She plays chess.", "She reads books."], "On Sundays I ride my bicycle."),
      pick("What does she do now after she loses?", ["She learns from her mistakes.", "She cries.", "She plays with her bicycle."], "Now I look at my mistakes and learn from them."),
      pick("What is her dream?", ["to teach other girls", "to buy a bicycle", "to visit her grandfather"], "I want to teach other girls to play chess."),
    ],
  },
];
