// Units 11 to 20. How a lesson is written is explained in make.ts

import { or, s, unit, w } from "./make";

export const A2 = [
  unit(11, "🏃", "Hozir nima qilyapsiz?", "Hozir bo'layotgan ishlar haqida gapirish", [
    {
      title: "Hozir o'qiyapman",
      tip: "“I read” — o'qiyman, “I am reading” — hozir o'qiyapman. Fe'lga “-ing” qo'shamiz, oldiga “am”, “is” yoki “are” qo'yamiz. “Wait”dan keyin esa “for” keladi.",
      words: [
        w("sit", "o'tirmoq", "🧘"),
        w("talk", "gaplashmoq", "💬"),
        w("wait", "kutmoq", "⏳"),
        w("stand", "tik turmoq"),
        w("now", "hozir"),
      ],
      sentences: [
        or(s("I am reading now.", "Men hozir o'qiyapman.", "reading", "read", "reads"), "Now I am reading."),
        s("She is waiting for the bus.", "U avtobusni kutyapti.", "waiting", "waits", "wait"),
        s("We are sitting in the park.", "Biz parkda o'tiribmiz.", "are", "is", "am"),
        s("I am talking to my friend.", "Men do'stim bilan gaplashyapman."),
      ],
    },
    {
      title: "U nima qilyapti?",
      tip: "Savolda “am”, “is” yoki “are” oldinga chiqadi: “What is he doing?” — U nima qilyapti? O'zbekchada bitta «uning» bor, inglizchada esa ikkita: “his” va “her”.",
      words: [
        w("draw", "rasm chizmoq", "🎨"),
        w("phone", "telefon", "📱"),
        w("smile", "jilmaymoq", "😄"),
        w("his", "uning (o'g'il bolaning)"),
        w("her", "uning (qiz bolaning)"),
      ],
      sentences: [
        s("What is he doing?", "U nima qilyapti?", "doing", "do", "does"),
        s("He is drawing a cat.", "U mushuk rasmini chizyapti.", "is", "are", "am"),
        s("Her baby is smiling.", "Uning chaqalog'i jilmayyapti.", "Her", "She", "He"),
        s("His phone is on the book.", "Uning telefoni kitobning ustida."),
      ],
    },
    {
      title: "Yo'q, uxlamayapman",
      tip: "Inkor uchun “not” qo'shamiz: “I am not sleeping” — Men uxlamayapman. Suhbatda qisqartiramiz: “he isn't”, “they aren't”. “They” — ular.",
      words: [
        w("cry", "yig'lamoq", "😭"),
        w("laugh", "kulmoq", "😂"),
        w("look", "qaramoq", "👀"),
        w("quiet", "jim", "🤫"),
        w("they", "ular"),
      ],
      sentences: [
        s("I am not sleeping.", "Men uxlamayapman.", "not", "no", "don't"),
        s("They are not laughing.", "Ular kulmayapti.", "are", "is", "am"),
        or(
          s("The baby is not crying now.", "Chaqaloq hozir yig'lamayapti.", "crying", "cry", "cries"),
          "Now the baby is not crying.",
          "Hozir chaqaloq yig'lamayapti."
        ),
        s("Look! They are playing.", "Qarang! Ular o'ynayapti."),
      ],
    },
    {
      title: "Rasmda nima bor?",
      tip: "Bitta narsa uchun “there is”, ko'p narsa uchun “there are” deymiz: “There are two boys” — Ikkita o'g'il bola bor. “Child” — bola, “children” — bolalar.",
      words: [
        w("picture", "rasm", "🖼️"),
        w("bike", "velosiped", "🚲"),
        w("ball", "to'p", "🏐"),
        w("people", "odamlar", "👥"),
        w("children", "bolalar"),
        w("ride", "minmoq"),
      ],
      sentences: [
        or(s("There are five people in the picture.", "Rasmda beshta odam bor.", "are", "is", "am"), "In the picture there are five people."),
        s("The girl is riding a bike.", "Qiz velosiped minyapti.", "riding", "ride", "rides"),
        s("The children are playing with a ball.", "Bolalar to'p bilan o'ynayapti.", "with", "in", "under"),
        or(s("Who is standing next to the tree?", "Daraxtning yonida kim turibdi?"), "Kim daraxtning yonida turibdi?"),
      ],
    },
  ]),

  unit(12, "🛋️", "Bizning uy", "Xonalar, mebel va uy ishlari", [
    {
      title: "Xonalar",
      tip: "“Our” — bizning: “our house” — bizning uyimiz. Ko'p xona nomi ikki so'zdan yasalgan: “bed” (karavot) va “room” (xona) birga “bedroom” — yotoqxona bo'ladi.",
      words: [
        w("bathroom", "hammom", "🛁"),
        w("bedroom", "yotoqxona", "🛌"),
        w("garden", "bog'", "🌻"),
        w("kitchen", "oshxona"),
        w("room", "xona"),
      ],
      sentences: [
        or(s("There are four rooms in our house.", "Bizning uyimizda to'rtta xona bor.", "are", "is", "have"), "In our house there are four rooms."),
        or(
          s("My mother is cooking in the kitchen.", "Onam oshxonada ovqat pishiryapti.", "kitchen", "bathroom", "bedroom"),
          "In the kitchen my mother is cooking.",
          "Oshxonada onam ovqat pishiryapti."
        ),
        s("The garden is behind the house.", "Bog' uyning orqasida.", "behind", "on", "under"),
        or(s("Where is the bathroom?", "Hammom qayerda?"), "Qayerda hammom?"),
      ],
    },
    {
      title: "Mebel",
      tip: "“A chair” — bitta stul, “some chairs” — bir nechta stul. Aniq sonini aytish kerak bo'lmasa, “some” yordam beradi.",
      words: [
        w("chair", "stul", "💺"),
        w("bed", "karavot", "🛏️"),
        w("sofa", "divan", "🛋️"),
        w("lamp", "chiroq", "💡"),
        w("table", "stol"),
        w("some", "bir nechta"),
      ],
      sentences: [
        or(s("There are some chairs in the kitchen.", "Oshxonada bir nechta stul bor.", "some", "a", "an"), "In the kitchen there are some chairs."),
        or(
          s("The cat is sleeping on the sofa.", "Mushuk divanda uxlayapti.", "on", "at", "under"),
          "On the sofa the cat is sleeping.",
          "Divanda mushuk uxlayapti."
        ),
        or(s("There is a lamp on the table.", "Stolning ustida chiroq bor.", "is", "are", "am"), "On the table there is a lamp."),
        or(s("My bed is big and warm.", "Mening karavotim katta va iliq."), "My bed is warm and big.", "Mening karavotim iliq va katta."),
      ],
    },
    {
      title: "Qayerda turibdi?",
      tip: "Yana uchta joy so'zi: “between” — orasida, “in front of” — oldida, “above” — tepasida. “On” tegib turadi, “above” esa tegmaydi: “The lamp is above the table” — Chiroq stolning tepasida.",
      words: [
        w("door", "eshik", "🚪"),
        w("wall", "devor", "🧱"),
        w("window", "deraza"),
        w("between", "orasida"),
        w("in front of", "oldida"),
        w("above", "tepasida"),
      ],
      sentences: [
        or(
          s("The sofa is between the door and the window.", "Divan eshik va deraza orasida.", "between", "above", "behind"),
          "The sofa is between the window and the door."
        ),
        s("The picture is above the bed.", "Rasm karavotning tepasida.", "above", "under", "in"),
        or(s("There is a car in front of the house.", "Uyning oldida mashina bor.", "front", "next", "near"), "In front of the house there is a car."),
        or(s("There is a big picture on the wall.", "Devorda katta rasm bor."), "On the wall there is a big picture."),
      ],
    },
    {
      title: "Uy ishlari",
      tip: "Ikki iborani shundayligicha yodlaymiz: “do the dishes” — idish yuvmoq, “take out the trash” — axlatni chiqarmoq. “Open” — ochmoq, “close” — yopmoq.",
      words: [
        w("clean", "tozalamoq", "🧹"),
        w("dishes", "idish-tovoq", "🍽️"),
        w("trash", "axlat", "🗑️"),
        w("open", "ochmoq"),
        w("close", "yopmoq"),
        w("floor", "pol"),
      ],
      sentences: [
        or(
          s("I clean my room every day.", "Men har kuni xonamni tozalayman.", "clean", "cleans", "cleaning"),
          "Every day I clean my room.",
          "Men xonamni har kuni tozalayman."
        ),
        s("My father is doing the dishes.", "Otam idish yuvyapti.", "doing", "making", "do"),
        or(s("Open the window, please.", "Derazani oching, iltimos."), "Please open the window.", "Iltimos, derazani oching."),
        or(s("Did you take out the trash?", "Siz axlatni chiqardingizmi?", "Did", "Do", "Are"), "Did you take the trash out?"),
      ],
    },
  ]),

  unit(13, "🛍️", "Xaridlar", "Sonlar, narxlar va do'konda gaplashish", [
    {
      title: "Katta sonlar",
      tip: "“Thirteen” — o'n uch, “fourteen” — o'n to'rt: 13 dan 19 gacha “teen” qo'shiladi. O'nliklar “ty” bilan tugaydi: “sixty” — oltmish. “Twenty-one” — yigirma bir.",
      words: [
        w("hundred", "yuz (100)", "💯"),
        w("eleven", "o'n bir"),
        w("twelve", "o'n ikki"),
        w("twenty", "yigirma"),
        w("fifty", "ellik"),
        w("class", "sinf"),
      ],
      sentences: [
        s("My sister is eleven.", "Mening singlim o'n bir yoshda.", "is", "has", "are"),
        s("Our teacher has a hundred books.", "O'qituvchimizning yuzta kitobi bor.", "has", "have", "is"),
        or(
          s("There are twenty students in our class.", "Bizning sinfimizda yigirmata o'quvchi bor.", "are", "is", "have"),
          "In our class there are twenty students."
        ),
        s("I have fifty photos on my phone.", "Mening telefonimda ellikta surat bor."),
      ],
    },
    {
      title: "Qancha turadi?",
      tip: "Narxni “How much is it?” — Qancha turadi? deb so'raymiz. Ko'p narsa bo'lsa: “How much are the shoes?” Sifatni “very” — juda kuchaytiradi: “very cheap” — juda arzon.",
      words: [
        w("money", "pul", "💵"),
        w("price", "narx", "🏷️"),
        w("expensive", "qimmat", "💎"),
        w("cheap", "arzon"),
        w("very", "juda"),
        w("how much", "qancha"),
      ],
      sentences: [
        s("How much is this bag?", "Bu sumka qancha turadi?", "much", "many", "old"),
        s("The coat is very expensive.", "Palto juda qimmat.", "is", "are", "am"),
        s("These socks are cheap.", "Bu paypoqlar arzon.", "These", "This", "There"),
        s("I don't have money.", "Menda pul yo'q."),
      ],
    },
    {
      title: "Kiyim do'konida",
      tip: "Yaqindagi narsa “this” va “these”, uzoqdagisi “that” va “those”. Ruxsatni “Can I …?” bilan so'raymiz: “Can I try it on?” — Kiyib ko'rsam bo'ladimi?",
      words: [
        w("cap", "kepka", "🧢"),
        w("boots", "etik", "🥾"),
        w("size", "o'lcham", "📏"),
        w("that", "anavi"),
        w("those", "anavilar"),
        w("try on", "kiyib ko'rmoq"),
      ],
      sentences: [
        s("How much is that cap?", "Anavi kepka qancha turadi?", "that", "those", "these"),
        or(s("Can I try on those boots?", "Anavi etikni kiyib ko'rsam bo'ladimi?", "those", "that", "this"), "Can I try those boots on?"),
        s("What size are you?", "Sizning o'lchamingiz nechchi?"),
        s("That hat is not your size.", "Anavi shlyapa sizning o'lchamingiz emas.", "That", "Those", "These"),
      ],
    },
    {
      title: "Bozorda",
      tip: "Savol va inkorda “some” o'rniga “any” keladi: “Do you have any carrots?” Miqdordan keyin “of” aytamiz: “a kilo of rice”. “Tomato” va “potato” ko'plikda “es” oladi.",
      words: [
        w("tomato", "pomidor", "🍅"),
        w("potato", "kartoshka", "🥔"),
        w("carrot", "sabzi", "🥕"),
        w("cucumber", "bodring", "🥒"),
        w("market", "bozor"),
        w("kilo", "kilogramm"),
      ],
      sentences: [
        s("Do you have any tomatoes?", "Sizda pomidor bormi?", "any", "a", "an"),
        or(s("Two kilos of potatoes, please.", "Ikki kilogramm kartoshka, iltimos.", "kilos", "kilo", "any"), "Iltimos, ikki kilogramm kartoshka."),
        or(s("We buy fruit at the market.", "Biz mevani bozordan sotib olamiz.", "at", "on", "under"), "Biz bozordan mevani sotib olamiz."),
        or(s("The carrots are cheap today.", "Bugun sabzi arzon."), "Today the carrots are cheap.", "Sabzi bugun arzon."),
      ],
    },
  ]),

  unit(14, "🎨", "Bo'sh vaqt", "Qiziqishlar, sport va odatlar", [
    {
      title: "Nima qilishni yoqtirasiz?",
      tip: "“Like” va “love”dan keyin fe'lga “-ing” qo'shamiz: “I like reading” — Men o'qishni yoqtiraman. Cholg'u asbobi oldida “the” turadi: “play the guitar” — gitara chalmoq.",
      words: [
        w("sing", "qo'shiq aytmoq", "🎤"),
        w("dance", "raqsga tushmoq", "💃"),
        w("guitar", "gitara", "🎸"),
        w("song", "qo'shiq", "🎶"),
        w("hobby", "sevimli mashg'ulot"),
        w("free time", "bo'sh vaqt"),
      ],
      sentences: [
        s("I like singing.", "Men qo'shiq aytishni yoqtiraman.", "singing", "sings", "song"),
        s("She loves dancing.", "U raqsga tushishni yaxshi ko'radi.", "loves", "love", "loving"),
        s("What is your hobby?", "Sizning sevimli mashg'ulotingiz nima?", "hobby", "song", "guitar"),
        or(
          s("He plays the guitar in his free time.", "U bo'sh vaqtida gitara chaladi."),
          "In his free time he plays the guitar.",
          "Bo'sh vaqtida u gitara chaladi."
        ),
      ],
    },
    {
      title: "Sport",
      tip: "To'p bilan o'ynaladigan o'yinlarda “play” deymiz: “play tennis”. Boshqa mashg'ulotlarda ko'pincha “go”: “go swimming”. “Win”ning o'tgan zamoni — “won”.",
      words: [
        w("tennis", "tennis", "🎾"),
        w("basketball", "basketbol", "🏀"),
        w("win", "g'alaba qozonmoq", "🏆"),
        w("team", "jamoa"),
        w("lose", "yutqazmoq"),
      ],
      sentences: [
        s("Do you play basketball?", "Siz basketbol o'ynaysizmi?", "play", "go", "plays"),
        or(
          s("Our team won yesterday.", "Bizning jamoamiz kecha g'alaba qozondi.", "won", "win", "wins"),
          "Yesterday our team won.",
          "Kecha bizning jamoamiz g'alaba qozondi."
        ),
        or(s("I go swimming in summer.", "Men yozda suzishga boraman.", "swimming", "swim", "swims"), "In summer I go swimming."),
        s("They didn't lose the game.", "Ular o'yinda yutqazmadi.", "lose", "lost", "loses"),
      ],
    },
    {
      title: "Doim yoki hech qachon",
      tip: "“Always” — doim, “usually” — odatda, “sometimes” — ba'zan, “never” — hech qachon. Ular fe'ldan oldin turadi: “I always read”. “Never” bilan “don't” kerak emas.",
      words: [
        w("coffee", "qahva", "☕"),
        w("vegetables", "sabzavotlar", "🥦"),
        w("always", "doim"),
        w("usually", "odatda"),
        w("sometimes", "ba'zan"),
        w("never", "hech qachon"),
      ],
      sentences: [
        or(s("I always do my homework.", "Men doim uy vazifamni qilaman.", "always", "never", "any"), "Men uy vazifamni doim qilaman."),
        s("She never drinks coffee.", "U hech qachon qahva ichmaydi.", "drinks", "drink", "drinking"),
        or(
          s("We sometimes eat ice cream.", "Biz ba'zan muzqaymoq yeymiz.", "eat", "eats", "eating"),
          "Sometimes we eat ice cream.",
          "We eat ice cream sometimes."
        ),
        or(
          s("He usually walks to school.", "U odatda maktabga piyoda boradi.", "walks", "walk", "walking"),
          "Usually he walks to school.",
          "Odatda u maktabga piyoda boradi.",
          "U maktabga odatda piyoda boradi."
        ),
      ],
    },
    {
      title: "Dam olish kunlari",
      tip: "Birga biror ish qilishni “Let's …” bilan taklif qilamiz: “Let's play!” — Keling, o'ynaymiz! Hafta kunlari oldida “on” turadi: “on Saturday” — shanba kuni.",
      words: [
        w("circus", "sirk", "🎪"),
        w("cinema", "kinoteatr", "🍿"),
        w("ticket", "chipta", "🎟️"),
        w("Saturday", "shanba"),
        w("weekend", "dam olish kunlari"),
        w("together", "birga"),
      ],
      sentences: [
        s("Let's go to the circus!", "Keling, sirkka boramiz!", "go", "goes", "going"),
        or(
          s("On Saturday we go to the cinema.", "Shanba kuni biz kinoteatrga boramiz.", "On", "In", "At"),
          "We go to the cinema on Saturday.",
          "Biz kinoteatrga shanba kuni boramiz."
        ),
        s("Let's cook together.", "Keling, birga ovqat pishiramiz."),
        s("What do you do on weekends?", "Siz dam olish kunlari nima qilasiz?", "What", "Who", "Where"),
      ],
    },
  ]),

  unit(15, "📏", "Taqqoslaymiz", "Kim balandroq, nima qiziqarliroq?", [
    {
      title: "Kattaroq, tezroq",
      tip: "Taqqoslash uchun sifatga “-er” qo'shamiz, undan keyin “than” aytamiz: “taller than Ali” — Alidan balandroq. “Big” esa “bigger” bo'ladi. “Or” — yoki.",
      words: [
        w("tall", "baland bo'yli", "🦒"),
        w("fast", "tez", "🐆"),
        w("slow", "sekin", "🐢"),
        w("short", "past bo'yli"),
        w("than", "…dan ko'ra"),
      ],
      sentences: [
        s("I am taller than my brother.", "Men ukamdan balandroqman.", "taller", "tall", "short"),
        s("A car is faster than a bike.", "Mashina velosipeddan tezroq.", "than", "with", "and"),
        s("A cat is smaller than a dog.", "Mushuk itdan kichkinaroq.", "smaller", "small", "bigger"),
        or(s("Who is older, Ali or Laylo?", "Kim kattaroq, Ali yoki Laylo?"), "Who is older, Laylo or Ali?", "Kim kattaroq, Laylo yoki Ali?"),
      ],
    },
    {
      title: "Yanada chiroyliroq",
      tip: "Uzun sifatlarga “-er” qo'shilmaydi, oldiga “more” qo'yamiz: “more beautiful than” — …dan chiroyliroq. “Easy” esa “easier” bo'ladi.",
      words: [
        w("beautiful", "chiroyli", "🦚"),
        w("flower", "gul", "🌸"),
        w("difficult", "qiyin", "🧩"),
        w("easy", "oson"),
        w("interesting", "qiziqarli"),
        w("more", "ko'proq"),
      ],
      sentences: [
        s("The book is more interesting than the film.", "Kitob filmdan qiziqarliroq.", "more", "much", "very"),
        s("English is not difficult.", "Ingliz tili qiyin emas.", "not", "no", "don't"),
        s("My mother is more beautiful than a flower.", "Mening onam guldan chiroyliroq.", "than", "with", "and"),
        s("This game is very easy.", "Bu o'yin juda oson."),
      ],
    },
    {
      title: "Eng, eng, eng!",
      tip: "«Eng» deyish uchun “the” va “-est” qo'shamiz: “the tallest” — eng baland bo'yli. Uzun sifatlarda “the most”: “the most beautiful” — eng chiroyli.",
      words: [
        w("world", "dunyo", "🌍"),
        w("whale", "kit", "🐋"),
        w("animal", "hayvon", "🐾"),
        w("river", "daryo"),
        w("long", "uzun"),
        w("high", "baland"),
      ],
      sentences: [
        or(
          s("The whale is the biggest animal in the world.", "Kit dunyodagi eng katta hayvon.", "biggest", "bigger", "big"),
          "The biggest animal in the world is the whale.",
          "Dunyodagi eng katta hayvon kit."
        ),
        s("This is the longest river.", "Bu eng uzun daryo.", "longest", "longer", "long"),
        s("It is the highest mountain in the world.", "Bu dunyodagi eng baland tog'.", "highest", "higher", "high"),
        or(s("Who is the fastest in your class?", "Sizning sinfingizda kim eng tez?"), "Kim sizning sinfingizda eng tez?"),
      ],
    },
    {
      title: "Yaxshi, yaxshiroq, eng yaxshi",
      tip: "Ikki sifat qoidaga bo'ysunmaydi: “good — better — the best” — yaxshi, yaxshiroq, eng yaxshi, “bad — worse — the worst” — yomon, yomonroq, eng yomon. “Good idea!” — Yaxshi fikr!",
      words: [
        w("good", "yaxshi", "👍"),
        w("bad", "yomon", "👎"),
        w("best", "eng yaxshi", "🥇"),
        w("better", "yaxshiroq"),
        w("worse", "yomonroq"),
        w("weather", "ob-havo", "⛅"),
      ],
      sentences: [
        s("You are my best friend.", "Siz mening eng yaxshi do'stimsiz.", "best", "better", "good"),
        s("My phone is better than your phone.", "Mening telefonim sizning telefoningizdan yaxshiroq.", "better", "best", "good"),
        or(s("The weather is worse today.", "Bugun ob-havo yomonroq."), "Today the weather is worse.", "Ob-havo bugun yomonroq."),
        s("It is a very good idea!", "Bu juda yaxshi fikr!", "good", "better", "best"),
      ],
    },
  ]),

  unit(16, "🗓️", "Rejalar", "Kelajak haqida gapirish va taklif qilish", [
    {
      title: "Nima qilmoqchisiz?",
      tip: "Rejamizni “going to” bilan aytamiz: “I am going to read” — Men o'qimoqchiman. “Going to”dan keyin fe'l o'zgarmaydi.",
      words: [
        w("learn", "o'rganmoq", "🧠"),
        w("rest", "dam olmoq", "😌"),
        w("tonight", "bugun kechqurun", "🌃"),
        w("next week", "keyingi hafta"),
        w("plan", "reja"),
      ],
      sentences: [
        or(s("I am going to rest tonight.", "Men bugun kechqurun dam olmoqchiman.", "going", "go", "goes"), "Tonight I am going to rest."),
        s("What are you going to do?", "Siz nima qilmoqchisiz?", "are", "is", "am"),
        or(
          s("They are going to play football next week.", "Ular keyingi hafta futbol o'ynamoqchi.", "play", "plays", "playing"),
          "Next week they are going to play football.",
          "Keyingi hafta ular futbol o'ynamoqchi."
        ),
        s("She is going to learn English.", "U ingliz tilini o'rganmoqchi."),
      ],
    },
    {
      title: "Bo'ladi!",
      tip: "O'ylaganimizni va va'dani “will” bilan aytamiz: “It will rain” — Yomg'ir yog'adi. Inkori — “won't”: “I won't go” — Men bormayman. “I think” — menimcha.",
      words: [
        w("think", "o'ylamoq", "🤔"),
        w("robot", "robot", "🤖"),
        w("rain", "yomg'ir", "☔"),
        w("soon", "tez orada"),
        w("maybe", "balki"),
      ],
      sentences: [
        or(
          s("I think it will rain soon.", "Menimcha, tez orada yomg'ir yog'adi.", "will", "is", "are"),
          "Menimcha, yomg'ir tez orada yog'adi."
        ),
        s("I will help you.", "Men sizga yordam beraman.", "help", "helps", "helping"),
        or(
          s("Maybe we will have a robot.", "Balki bizda robot bo'ladi.", "have", "has", "are"),
          "We will have a robot, maybe."
        ),
        s("We won't lose the game.", "Biz o'yinda yutqazmaymiz."),
      ],
    },
    {
      title: "Mehmonga chaqiramiz",
      tip: "Muloyim taklif “Would you like …?” bilan boshlanadi: “Would you like some tea?” — Choy xohlaysizmi? “Would you like to dance?” — Raqsga tushishni xohlaysizmi?",
      words: [
        w("birthday", "tug'ilgan kun", "🎂"),
        w("picnic", "piknik", "🧺"),
        w("invite", "taklif qilmoq", "💌"),
        w("come", "kelmoq"),
        w("busy", "band"),
        w("of course", "albatta"),
      ],
      sentences: [
        s("Would you like some cake?", "Siz tort xohlaysizmi?", "Would", "Do", "Are"),
        s("Would you like to come to my birthday?", "Siz mening tug'ilgan kunimga kelishni xohlaysizmi?", "come", "comes", "coming"),
        or(s("Sorry, I am busy on Saturday.", "Kechirasiz, men shanba kuni bandman.", "busy", "easy", "cheap"), "Sorry, on Saturday I am busy."),
        or(s("Of course, I will come!", "Albatta, men kelaman!"), "I will come, of course!", "I will of course come!"),
      ],
    },
    {
      title: "Soat necha?",
      tip: "“What time is it?” — Soat necha? Yarim soatni “half past” bilan aytamiz: “half past three” — uch yarim. “Have lunch” — tushlik qilmoq.",
      words: [
        w("clock", "soat", "🕒"),
        w("lunch", "tushlik", "🥪"),
        w("dinner", "kechki ovqat", "🍝"),
        w("meet", "uchrashmoq"),
        w("half", "yarim"),
        w("what time", "soat nechada"),
      ],
      sentences: [
        s("What time is it?", "Soat necha?", "time", "clock", "old"),
        s("Let's meet at half past three.", "Keling, soat uch yarimda uchrashamiz.", "at", "on", "in"),
        or(s("We have lunch at one.", "Biz soat birda tushlik qilamiz.", "have", "has", "are"), "At one we have lunch."),
        or(s("What time is dinner?", "Kechki ovqat soat nechada?"), "Soat nechada kechki ovqat?"),
      ],
    },
  ]),

  unit(17, "✈️", "Sayohat", "Aeroport, mehmonxona va taassurotlar", [
    {
      title: "Yo'lga tayyormiz",
      tip: "“I need …” — menga … kerak: “I need a map” — Menga xarita kerak. “Don't forget” — unutmang.",
      words: [
        w("passport", "pasport", "🛂"),
        w("suitcase", "chamadon", "🧳"),
        w("map", "xarita", "🗺️"),
        w("airport", "aeroport", "🛫"),
        w("need", "kerak bo'lmoq"),
        w("forget", "unutmoq"),
      ],
      sentences: [
        s("I need a passport.", "Menga pasport kerak.", "need", "needs", "am"),
        s("Don't forget your ticket!", "Chiptangizni unutmang!", "Don't", "Not", "No"),
        or(s("Where is my suitcase?", "Mening chamadonim qayerda?"), "Qayerda mening chamadonim?"),
        or(s("We went to the airport by bus.", "Biz aeroportga avtobusda bordik.", "went", "go", "goes"), "Biz avtobusda aeroportga bordik."),
      ],
    },
    {
      title: "Mehmonxonada",
      tip: "Muloyim iltimos “I would like …” bilan boshlanadi: “I would like a ticket” — Men chipta olmoqchiman. “Here is …” — mana …: “Here is your ticket” — Mana chiptangiz.",
      words: [
        w("hotel", "mehmonxona", "🏨"),
        w("key", "kalit", "🔑"),
        w("shower", "dush", "🚿"),
        w("guest", "mehmon"),
        w("stay", "qolmoq"),
        w("for", "uchun"),
      ],
      sentences: [
        s("I would like a room for two nights.", "Men ikki kechaga xona olmoqchiman.", "for", "by", "on"),
        s("Here is your key.", "Mana kalitingiz.", "your", "you", "I"),
        s("We stayed in a small hotel.", "Biz kichkina mehmonxonada qoldik.", "stayed", "stay", "staying"),
        s("Is there a shower in the room?", "Xonada dush bormi?"),
      ],
    },
    {
      title: "Dengiz bo'yida",
      tip: "“Too” — ham. U gap oxirida turadi: “I like the sea too” — Men ham dengizni yoqtiraman. “Sun” oldida doim “the” bor: “the sun”, chunki quyosh bitta.",
      words: [
        w("boat", "qayiq", "⛵"),
        w("sun", "quyosh", "🌞"),
        w("island", "orol", "🏝️"),
        w("beach", "plyaj"),
        w("sand", "qum"),
        w("too", "ham"),
      ],
      sentences: [
        s("The island is very beautiful.", "Orol juda chiroyli.", "very", "much", "any"),
        s("The children are playing in the sand.", "Bolalar qumda o'ynayapti.", "are", "is", "was"),
        or(s("I like the beach too.", "Men ham plyajni yoqtiraman."), "Men plyajni ham yoqtiraman."),
        or(s("We went to the island by boat.", "Biz orolga qayiqda bordik.", "by", "on", "at"), "Biz qayiqda orolga bordik."),
      ],
    },
    {
      title: "Safar qanday o'tdi?",
      tip: "Safardan qaytgan do'stdan so'raymiz: “How was your trip?” Yana uch o'tgan zamon: “take” — “took”, “fly” — “flew”, “come” — “came”. “Many photos” — ko'p surat.",
      words: [
        w("trip", "safar", "🚞"),
        w("camera", "fotoapparat", "📸"),
        w("souvenir", "esdalik sovg'a"),
        w("took", "oldi"),
        w("flew", "uchdi"),
        w("came", "keldi"),
      ],
      sentences: [
        s("How was your trip?", "Safaringiz qanday o'tdi?", "was", "were", "did"),
        s("We flew to London.", "Biz Londonga uchdik.", "flew", "fly", "flies"),
        s("I took many photos.", "Men ko'p surat oldim."),
        or(
          s("They came home yesterday.", "Ular kecha uyga keldi.", "came", "come", "comes"),
          "Yesterday they came home.",
          "Kecha ular uyga keldi.",
          "Ular uyga kecha keldi."
        ),
      ],
    },
  ]),

  unit(18, "👩‍🚀", "Kasblar", "Kim nima ish qiladi va kim bo'lmoqchisiz?", [
    {
      title: "Kim bo'lib ishlaydi?",
      tip: "Kasbni shunday so'raymiz: “What does he do?” — U kim bo'lib ishlaydi? Javobda “a” yoki “an” unutilmaydi: “He is a driver” — U haydovchi.",
      words: [
        w("pilot", "uchuvchi", "👨‍✈️"),
        w("farmer", "fermer", "👩‍🌾"),
        w("singer", "qo'shiqchi", "👨‍🎤"),
        w("police officer", "politsiyachi", "👮"),
        w("driver", "haydovchi"),
        w("nurse", "hamshira"),
      ],
      sentences: [
        s("What does your father do?", "Sizning otangiz kim bo'lib ishlaydi?", "does", "is", "are"),
        s("Her brother is a pilot.", "Uning akasi uchuvchi.", "a", "an", "am"),
        s("The farmer works in the garden.", "Fermer bog'da ishlaydi.", "works", "work", "working"),
        s("The nurse helps the doctor.", "Hamshira shifokorga yordam beradi.", "helps", "help", "helping"),
      ],
    },
    {
      title: "Ular nima qiladi?",
      tip: "Ko'p kasb nomi fe'ldan yasaladi, oxiriga “-er” qo'shamiz: “teach” — “teacher”, “sing” — “singer”, “drive” — “driver”. “He” va “she” bilan “teach” “teaches” bo'ladi.",
      words: [
        w("build", "qurmoq", "🏗️"),
        w("truck", "yuk mashinasi", "🚚"),
        w("grow", "o'stirmoq", "🌱"),
        w("drive", "haydamoq"),
        w("fly", "uchmoq"),
        w("teach", "dars bermoq"),
      ],
      sentences: [
        s("My father builds houses.", "Otam uylar quradi.", "builds", "build", "building"),
        s("He drives a big truck.", "U katta yuk mashinasini haydaydi.", "drives", "drive", "driving"),
        s("Farmers grow vegetables.", "Fermerlar sabzavot o'stiradi.", "grow", "grows", "growing"),
        s("My mother teaches English.", "Onam ingliz tilidan dars beradi."),
      ],
    },
    {
      title: "Qilishim kerak",
      tip: "Majburiyatni “have to” bilan aytamiz: “I have to go” — Men ketishim kerak. “He” va “she” bilan “has to” deymiz. “Don't have to” — shart emas.",
      words: [
        w("office", "ofis", "🏢"),
        w("early", "barvaqt", "🐓"),
        w("uniform", "forma"),
        w("get up", "o'rindan turmoq"),
        w("have to", "majbur bo'lmoq"),
        w("start", "boshlamoq"),
      ],
      sentences: [
        s("I have to get up early.", "Men barvaqt turishim kerak.", "to", "at", "for"),
        s("She has to wear a uniform.", "U forma kiyishi kerak.", "has", "have", "can"),
        or(s("You don't have to cook today.", "Siz bugun ovqat pishirishingiz shart emas.", "don't", "not", "aren't"), "Today you don't have to cook."),
        or(
          s("We start work at nine.", "Biz ishni soat to'qqizda boshlaymiz."),
          "At nine we start work.",
          "Biz soat to'qqizda ishni boshlaymiz.",
          "Soat to'qqizda biz ishni boshlaymiz."
        ),
      ],
    },
    {
      title: "Kelajakdagi kasbim",
      tip: "“I want to be …” — Men … bo'lmoqchiman. Sababini “because” bilan aytamiz: “because I love animals” — chunki men hayvonlarni yaxshi ko'raman.",
      words: [
        w("scientist", "olim", "👩‍🔬"),
        w("engineer", "muhandis", "👷"),
        w("artist", "rassom", "👨‍🎨"),
        w("job", "kasb"),
        w("because", "chunki"),
      ],
      sentences: [
        s("I want to be a scientist.", "Men olim bo'lmoqchiman.", "be", "am", "is"),
        s("Do you want to be an engineer?", "Siz muhandis bo'lmoqchimisiz?", "an", "a", "any"),
        or(
          s("I love my job because it is interesting.", "Men kasbimni yaxshi ko'raman, chunki u qiziqarli.", "because", "with", "than"),
          "Because it is interesting, I love my job."
        ),
        s("The artist is drawing a horse.", "Rassom ot rasmini chizyapti."),
      ],
    },
  ]),

  unit(19, "🕌", "O'zbekiston", "Yurtimiz haqida inglizcha gapirish", [
    {
      title: "Mening yurtim",
      tip: "“Where are you from?” — Siz qayerdansiz? “I am from Uzbekistan” — Men O'zbekistondanman. Mamlakat va shahar nomlari doim katta harf bilan yoziladi.",
      words: [
        w("village", "qishloq", "🏘️"),
        w("flag", "bayroq", "🚩"),
        w("desert", "cho'l", "🏜️"),
        w("country", "mamlakat"),
        w("capital", "poytaxt"),
        w("from", "…dan (joydan)"),
      ],
      sentences: [
        s("I am from Uzbekistan.", "Men O'zbekistondanman.", "from", "with", "by"),
        or(
          s("Tashkent is the capital of our country.", "Toshkent mamlakatimizning poytaxti.", "capital", "village", "flag"),
          "The capital of our country is Tashkent.",
          "Mamlakatimizning poytaxti Toshkent."
        ),
        s("Where are you from?", "Siz qayerdansiz?", "are", "is", "do"),
        s("My grandmother lives in a village.", "Mening buvim qishloqda yashaydi.", "lives", "live", "living"),
      ],
    },
    {
      title: "Dasturxon atrofida",
      tip: "“Green tea” — ko'k choy. Ovqat haqida “try” — tatib ko'rmoq: “Try our plov!” — Palovimizni tatib ko'ring!",
      words: [
        w("plov", "palov", "🍛"),
        w("melon", "qovun", "🍈"),
        w("spoon", "qoshiq", "🥄"),
        w("delicious", "mazali"),
        w("try", "tatib ko'rmoq"),
      ],
      sentences: [
        s("Our plov is delicious.", "Bizning palovimiz mazali.", "is", "are", "am"),
        s("Try this melon!", "Bu qovunni tatib ko'ring!", "this", "these", "those"),
        s("Guests always drink green tea.", "Mehmonlar doim ko'k choy ichadi.", "drink", "drinks", "drinking"),
        s("Do you eat plov with a spoon?", "Siz palovni qoshiq bilan yeysizmi?", "with", "by", "for"),
      ],
    },
    {
      title: "Bayramlar",
      tip: "Oy nomi oldida “in” turadi: “in March” — martda. Kun nomi oldida esa “on”: “on Saturday”. Bayram bilan “Happy …!” deb tabriklaymiz.",
      words: [
        w("holiday", "bayram", "🎊"),
        w("New Year", "Yangi yil", "🎄"),
        w("fireworks", "mushakbozlik", "🎆"),
        w("favorite", "sevimli"),
        w("celebrate", "nishonlamoq"),
        w("March", "mart"),
      ],
      sentences: [
        or(
          s("We celebrate Navruz in March.", "Biz Navro'zni martda nishonlaymiz.", "in", "on", "at"),
          "In March we celebrate Navruz.",
          "Biz martda Navro'zni nishonlaymiz."
        ),
        s("Happy New Year!", "Yangi yilingiz bilan!"),
        or(
          s("Navruz is my favorite holiday.", "Navro'z mening sevimli bayramim.", "is", "are", "am"),
          "My favorite holiday is Navruz.",
          "Mening sevimli bayramim Navro'z."
        ),
        or(
          s("We watched the fireworks together.", "Biz mushakbozlikni birga tomosha qildik.", "watched", "watch", "watches"),
          "Together we watched the fireworks.",
          "Biz birga mushakbozlikni tomosha qildik."
        ),
      ],
    },
    {
      title: "Sayyohga yordam beramiz",
      tip: "Sayyohga yordam taklif qilamiz: “Can I help you?” — Yordam beraymi? Yo'l ko'rsatganda: “I can show you the way” — Yo'lni ko'rsata olaman.",
      words: [
        w("ancient", "qadimiy", "🏺"),
        w("show", "ko'rsatmoq", "👉"),
        w("tourist", "sayyoh"),
        w("famous", "mashhur"),
        w("building", "bino"),
        w("way", "yo'l"),
      ],
      sentences: [
        s("Can I help you?", "Sizga yordam beraymi?", "help", "helps", "helping"),
        or(
          s("This building is ancient and beautiful.", "Bu bino qadimiy va chiroyli."),
          "This building is beautiful and ancient.",
          "Bu bino chiroyli va qadimiy."
        ),
        s("Bukhara is a very famous city.", "Buxoro juda mashhur shahar.", "a", "an", "are"),
        or(s("I can show you the way.", "Men sizga yo'lni ko'rsata olaman.", "show", "shows", "showing"), "Men yo'lni sizga ko'rsata olaman."),
      ],
    },
  ]),

  unit(20, "📖", "Hikoya aytamiz", "O'tgan voqealarni qiziqarli so'zlab berish", [
    {
      title: "O'sha paytda",
      tip: "O'tmishda davom etib turgan ishni “was” yoki “were” va “-ing” bilan aytamiz: “I was sleeping” — Men uxlayotgan edim. “When” — …ganda: “when the phone rang” — telefon jiringlaganda.",
      words: [
        w("story", "hikoya", "📜"),
        w("storm", "bo'ron", "⛈️"),
        w("dark", "qorong'i", "🌑"),
        w("ring", "jiringlamoq", "🔔"),
        w("when", "…ganda (qachon)"),
      ],
      sentences: [
        or(s("I was sleeping at ten.", "Men soat o'nda uxlayotgan edim.", "was", "were", "am"), "At ten I was sleeping."),
        s("They were watching a film.", "Ular film tomosha qilayotgan edi.", "were", "was", "are"),
        or(s("It was dark and cold.", "Havo qorong'i va sovuq edi."), "It was cold and dark.", "Havo sovuq va qorong'i edi."),
        or(s("I was reading when the phone rang.", "Telefon jiringlaganda men o'qiyotgan edim.", "reading", "read", "reads"), "When the phone rang, I was reading."),
      ],
    },
    {
      title: "Avval, so'ng, nihoyat",
      tip: "Hikoyani bog'lovchi so'zlar bezaydi: “first” — avval, “then” — so'ng, “finally” — nihoyat. “Run”ning o'tgan zamoni — “ran”: “ran away” — qochib ketdi.",
      words: [
        w("wolf", "bo'ri", "🐺"),
        w("forest", "o'rmon", "🌲"),
        w("suddenly", "to'satdan", "⚡"),
        w("first", "avval"),
        w("then", "so'ng"),
        w("finally", "nihoyat"),
      ],
      sentences: [
        or(
          s("First we went to the forest.", "Avval biz o'rmonga bordik.", "went", "go", "goes"),
          "We went to the forest first.",
          "We first went to the forest."
        ),
        or(
          s("Suddenly we saw a wolf.", "To'satdan biz bo'rini ko'rdik.", "saw", "see", "sees"),
          "We suddenly saw a wolf."
        ),
        or(
          s("Then the wolf ran away.", "So'ng bo'ri qochib ketdi.", "ran", "run", "runs"),
          "The wolf then ran away.",
          "Bo'ri so'ng qochib ketdi."
        ),
        or(
          s("Finally we came home.", "Nihoyat biz uyga keldik."),
          "We finally came home.",
          "We came home, finally."
        ),
      ],
    },
    {
      title: "Nega? Chunki…",
      tip: "“Why?” — nega? Javob “because” bilan boshlanadi. Natijani “so” — shuning uchun, qarama-qarshilikni “but” — lekin bog'laydi. “It” — u yoki uni.",
      words: [
        w("why", "nega", "🤷"),
        w("afraid", "qo'rqqan", "😨"),
        w("surprised", "hayron", "😲"),
        w("so", "shuning uchun"),
        w("but", "lekin"),
      ],
      sentences: [
        s("Why are you crying?", "Siz nega yig'layapsiz?", "are", "do", "is"),
        s("She is afraid of dogs.", "U itlardan qo'rqadi.", "of", "from", "with"),
        s("I was tired, so I went home.", "Men charchagan edim, shuning uchun uyga ketdim.", "so", "because", "but"),
        s("The rice was hot, but we ate it.", "Guruch issiq edi, lekin biz uni yedik."),
      ],
    },
    {
      title: "Eng zo'r kunim",
      tip: "Taassurotni kuchli gap bilan yakunlaymiz: “It was the best day of my life!” — Bu hayotimdagi eng yaxshi kun edi! “Remember” — eslamoq, “forget” — unutmoq.",
      words: [
        w("prize", "sovrin", "🏅"),
        w("parents", "ota-ona", "👪"),
        w("day", "kun", "📆"),
        w("life", "hayot"),
        w("remember", "eslamoq"),
      ],
      sentences: [
        or(
          s("I won a prize at school.", "Men maktabda sovrin yutdim.", "won", "win", "wins"),
          "At school I won a prize."
        ),
        s("My parents were very happy.", "Ota-onam juda xursand edi.", "were", "was", "is"),
        s("It was the best day of my life.", "Bu hayotimdagi eng yaxshi kun edi.", "best", "better", "good"),
        or(s("I will always remember this day.", "Men bu kunni doim eslayman."), "I will remember this day always.", "Men doim bu kunni eslayman."),
      ],
    },
  ]),
];
