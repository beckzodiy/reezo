// Units 11 to 20, and 36 to 40 and 51 to 55 between them. How a lesson is written is explained in make.ts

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

  unit(36, "🧑‍🌾", "Dalada", "Dala ishlari, hosil va kimga?", [
    {
      title: "Dalada ish qizg'in",
      tip: "Har doim yoki hozir? “He works in the field every day” — U har kuni dalada ishlaydi. “He is working in the field now” — U hozir dalada ishlayapti.",
      words: [
        w("field", "dala", "🌾"),
        w("tractor", "traktor", "🚜"),
        w("dig", "qazimoq", "⛏️"),
        w("seed", "urug'"),
        w("outside", "tashqarida"),
      ],
      sentences: [
        s("The tractor is in the field.", "Traktor dalada.", "in", "under", "between"),
        or(s("My uncle is working in the field now.", "Mening tog'am hozir dalada ishlayapti.", "working", "works", "work"), "Now my uncle is working in the field.", "Hozir mening tog'am dalada ishlayapti.", "Hozir tog'am dalada ishlayapti."),
        s("We are digging in the garden.", "Biz bog'da yer qazyapmiz.", "digging", "dig", "digs"),
        or(s("The children are playing outside.", "Bolalar tashqarida o'ynayapti."), "Tashqarida bolalar o'ynayapti."),
      ],
    },
    {
      title: "Hosil",
      tip: "“There are some onions” — Bir nechta piyoz bor. Yaqindagi bitta narsa — “this”, bir nechtasi — “these”: “this pumpkin”, “these onions”.",
      words: [
        w("onion", "piyoz", "🧅"),
        w("pumpkin", "oshqovoq", "🎃"),
        w("basket", "savat", "🧺"),
        w("pick", "termoq"),
        w("heavy", "og'ir"),
      ],
      sentences: [
        s("This pumpkin is heavy.", "Bu oshqovoq og'ir.", "This", "These", "They"),
        or(s("There are some onions in the basket.", "Savatda bir nechta piyoz bor.", "some", "a", "an"), "Bir nechta piyoz savatda bor."),
        or(s("We pick apples in autumn.", "Biz kuzda olma teramiz.", "pick", "picks", "picking"), "In autumn we pick apples.", "Kuzda biz olma teramiz."),
        s("My grandmother is picking strawberries.", "Mening buvim qulupnay teryapti."),
      ],
    },
    {
      title: "Bizga yordam bering!",
      tip: "Kimga yoki kimni? “I” — “me”, “he” — “him”, “she” — “her”, “we” — “us”, “they” — “them”. “Help us!” — Bizga yordam bering!",
      words: [
        w("box", "quti", "📦"),
        w("bring", "olib kelmoq"),
        w("him", "unga, uni (o'g'il bolaga)"),
        w("us", "bizga, bizni"),
        w("them", "ularga, ularni"),
      ],
      sentences: [
        or(s("Bring us some water, please.", "Bizga suv olib keling, iltimos.", "us", "we", "our"), "Please bring us some water.", "Iltimos, bizga suv olib keling."),
        or(s("Can you help him?", "Siz unga yordam bera olasizmi?", "him", "he", "his"), "Unga yordam bera olasizmi?"),
        s("Look at them!", "Ularga qarang!", "them", "they", "these"),
        s("These boxes are heavy.", "Bu qutilar og'ir."),
      ],
    },
    {
      title: "Panjara va kuchukcha",
      tip: "Doim bo'ladigan ishga “-s” qo'shamiz: “The dog barks every day” — It har kuni vovullaydi. Hozir bo'layotganiga “-ing”: “The dog is barking” — It vovullayapti.",
      words: [
        w("paint", "bo'yamoq", "🖌️"),
        w("bark", "vovullamoq", "🐕"),
        w("hole", "teshik", "🕳️"),
        w("fence", "panjara"),
        w("hold", "ushlab turmoq"),
      ],
      sentences: [
        s("My father is painting the fence.", "Mening otam panjarani bo'yayapti.", "painting", "paints", "paint"),
        or(s("Our dog barks every day.", "Bizning itimiz har kuni vovullaydi.", "barks", "bark", "barking"), "Itimiz har kuni vovullaydi.", "Har kuni bizning itimiz vovullaydi.", "Every day our dog barks."),
        s("There is a hole in the fence.", "Panjarada teshik bor.", "is", "are", "am"),
        or(s("Hold the box, please.", "Qutini ushlab turing, iltimos."), "Please hold the box.", "Iltimos, qutini ushlab turing."),
      ],
    },
  ]),
  unit(51, "🧹", "Uy yumushlari", "Tozalik, jihozlar va hozirgi ishlar", [
    {
      title: "Tozalik kuni",
      tip: "Hozir bo'layotgan ishni “-ing” bilan aytamiz: “I am sweeping the floor” — Men pol supuryapman. Savolda “is” oldinga chiqadi: “Is she washing …?”",
      words: [
        w("soap", "sovun", "🧼"),
        w("sponge", "gubka", "🧽"),
        w("broom", "supurgi", "🧹"),
        w("sweep", "supurmoq"),
        w("dirty", "iflos"),
      ],
      sentences: [
        s("I am sweeping the floor.", "Men pol supuryapman.", "sweeping", "sweep", "sweeps"),
        s("The windows are dirty.", "Derazalar iflos.", "are", "is", "am"),
        s("Is she washing the dishes with a sponge?", "U idishlarni gubka bilan yuvyaptimi?", "washing", "washes", "wash"),
        or(s("Bring me the soap, please.", "Menga sovunni olib keling, iltimos.", "me", "I", "my"), "Sovunni menga olib keling, iltimos."),
      ],
    },
    {
      title: "Oshxona jihozlari",
      tip: "“Some” — bir nechta: “There are some eggs” — Bir nechta tuxum bor. Ko'plikda “there is” emas, “there are” deymiz.",
      words: [
        w("fridge", "muzlatkich", "🧊"),
        w("toaster", "toster", "🍞"),
        w("sink", "rakovina", "🚰"),
        w("shelf", "tokcha"),
        w("cupboard", "shkaf"),
      ],
      sentences: [
        or(s("There are some eggs in the fridge.", "Muzlatkichda bir nechta tuxum bor.", "some", "a", "an"), "Bir nechta tuxum muzlatkichda bor."),
        s("The plates are on the shelf.", "Likopchalar tokchada.", "on", "between", "at"),
        or(s("The cupboard is between the door and the window.", "Shkaf eshik va deraza orasida.", "between", "under", "in"), "The cupboard is between the window and the door.", "Shkaf deraza va eshik orasida."),
        s("He is cleaning the sink.", "U rakovinani tozalayapti.", "is", "are", "am"),
      ],
    },
    {
      title: "Kir kuni",
      tip: "“Them” — ularni: “Fold them, please” — Ularni taxlang, iltimos. “His” — uning (o'g'il bola yoki erkakniki), “her” — uning (qiz bola yoki ayolniki).",
      words: [
        w("towel", "sochiq", "🧖"),
        w("laundry", "kir (kiyimlar)", "🧺"),
        w("pillow", "yostiq", "🛏️"),
        w("hang", "osmoq"),
        w("fold", "taxlamoq"),
      ],
      sentences: [
        s("My mother is hanging the towels.", "Onam sochiqlarni osyapti.", "hanging", "hangs", "hang"),
        s("Fold them, please.", "Ularni taxlang, iltimos.", "them", "they", "he"),
        s("Are you folding the laundry?", "Siz kirlarni taxlayapsizmi?", "folding", "folds", "fold"),
        s("His pillow is on the floor.", "Uning yostig'i polda.", "His", "He", "Him"),
      ],
    },
    {
      title: "Kim qayerda?",
      tip: "“Upstairs” — yuqori qavatda, “downstairs” — pastki qavatda. Bu so'zlardan oldin “in” ham, “the” ham qo'yilmaydi: “They are upstairs”.",
      words: [
        w("roof", "tom", "🏠"),
        w("upstairs", "yuqori qavatda", "🔼"),
        w("downstairs", "pastki qavatda", "🔽"),
        w("stairs", "zina"),
        w("balcony", "balkon"),
      ],
      sentences: [
        s("The children are playing upstairs.", "Bolalar yuqori qavatda o'ynayapti.", "are", "is", "am"),
        s("Is the cat sitting on the roof?", "Mushuk tomda o'tiribdimi?", "sitting", "sits", "sit"),
        s("We are talking on the balcony.", "Biz balkonda gaplashyapmiz.", "talking", "talks", "talk"),
        s("They are not running on the stairs.", "Ular zinada yugurmayapti.", "not", "don't", "no"),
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

  unit(37, "🏕️", "Lagerda", "Lagerga tayyorgarlik, qoidalar va tungi osmon", [
    {
      title: "Ryukzakni yig'amiz",
      tip: "Taklif qilsak, “Let's” deymiz: “Let's pack!” — Keling, yig'inamiz! “In the tent” — chodirda, “at the camp” — lagerda.",
      words: [
        w("tent", "chodir", "⛺"),
        w("backpack", "ryukzak", "🎒"),
        w("flashlight", "fonar", "🔦"),
        w("camp", "lager"),
        w("pack", "yig'ishtirmoq (sumkani)"),
      ],
      sentences: [
        s("Let's pack our backpacks!", "Keling, ryukzaklarimizni yig'amiz!", "pack", "packs", "packing"),
        s("My flashlight is in the tent.", "Mening fonarim chodirda.", "in", "on", "between"),
        s("Do you have a flashlight?", "Sizda fonar bormi?", "Do", "Are", "Is"),
        or(s("Our camp is near the mountain.", "Bizning lagerimiz tog' yaqinida."), "Lagerimiz tog' yaqinida."),
      ],
    },
    {
      title: "Bir bo'lak pitsa",
      tip: "Sanab bo'lmaydigan ovqatni bo'laklab sanaymiz: “a piece of cake” — bir bo'lak tort, “two pieces of pizza” — ikki bo'lak pitsa. O'rtada doim “of” turadi.",
      words: [
        w("sandwich", "sendvich", "🥪"),
        w("pizza", "pitsa", "🍕"),
        w("butter", "sariyog'", "🧈"),
        w("jam", "murabbo"),
        w("piece", "bo'lak"),
      ],
      sentences: [
        s("I want a piece of pizza.", "Men bir bo'lak pitsa xohlayman.", "of", "in", "on"),
        s("She is making sandwiches.", "U sendvich tayyorlayapti.", "making", "makes", "make"),
        or(s("Two pieces of cake, please.", "Ikki bo'lak tort, iltimos.", "pieces", "piece", "pizza"), "Please, two pieces of cake.", "Iltimos, ikki bo'lak tort."),
        or(s("I like bread with butter and jam.", "Men sariyog' va murabboli nonni yoqtiraman."), "I like bread with jam and butter."),
      ],
    },
    {
      title: "Lager qoidalari",
      tip: "“Must” — kerak, “must not”, qisqasi “mustn't” — mumkin emas: “You mustn't swim alone” — Yolg'iz suzish mumkin emas. Ikkalasidan keyin ham fe'l o'zgarmaydi.",
      words: [
        w("fire", "olov", "🔥"),
        w("lake", "ko'l", "🏞️"),
        w("rule", "qoida", "📋"),
        w("alone", "yolg'iz"),
        w("must not", "mumkin emas"),
      ],
      sentences: [
        s("You mustn't swim alone.", "Yolg'iz suzish mumkin emas.", "swim", "swims", "swimming"),
        s("We must listen to our teacher.", "Biz o'qituvchimizni tinglashimiz kerak.", "must", "are", "have"),
        or(s("Don't play near the fire!", "Olov yaqinida o'ynamang!", "Don't", "Not", "No"), "Olovning yaqinida o'ynamang!"),
        or(s("There is a lake near our camp.", "Bizning lagerimiz yaqinida ko'l bor."), "Lagerimiz yaqinida ko'l bor."),
      ],
    },
    {
      title: "Yulduzlar ostida",
      tip: "Oy va quyosh bitta, shuning uchun doim “the” bilan aytiladi: “the moon”, “the sun”. “Look at the stars!” — Yulduzlarga qarang! “Look”dan keyin “at” kerak.",
      words: [
        w("star", "yulduz", "⭐"),
        w("moon", "oy (osmondagi)", "🌕"),
        w("campfire", "gulxan", "🏕️"),
        w("bright", "yorqin"),
        w("blanket", "adyol"),
      ],
      sentences: [
        s("Look at the stars!", "Yulduzlarga qarang!", "at", "on", "in"),
        s("The moon is very bright.", "Oy juda yorqin.", "The", "A", "An"),
        or(s("We sing together at the campfire.", "Biz gulxan yonida birga qo'shiq aytamiz.", "sing", "sings", "singing"), "Biz birga gulxan yonida qo'shiq aytamiz.", "At the campfire we sing together.", "Gulxan yonida biz birga qo'shiq aytamiz."),
        s("Can I have a blanket?", "Menga adyol bera olasizmi?"),
      ],
    },
  ]),
  unit(52, "🎡", "O'yingohda", "O'yinlar, sport va tabiat", [
    {
      title: "Attraksionlar",
      tip: "“How much is …?” — … qancha turadi? “Like”dan keyin “-ing” keladi: “I like riding the carousel” — Men karuselda uchishni yoqtiraman.",
      words: [
        w("big wheel", "charxpalak", "🎡"),
        w("carousel", "karusel", "🎠"),
        w("cotton candy", "shakarli paxta", "🍭"),
        w("queue", "navbat"),
        w("adult", "katta yoshli odam"),
      ],
      sentences: [
        s("How much is a ride on the big wheel?", "Charxpalakda uchish qancha turadi?", "much", "many", "old"),
        s("I like riding the carousel.", "Men karuselda uchishni yoqtiraman.", "riding", "rides", "ride"),
        s("There are fifty people in the queue.", "Navbatda ellik kishi bor.", "are", "is", "am"),
        s("We never eat cotton candy.", "Biz hech qachon shakarli paxta yemaymiz.", "never", "not", "no"),
      ],
    },
    {
      title: "Stol o'yinlari",
      tip: "“Must not” — mumkin emas: “You must not cheat” — G'irrom qilmasligingiz kerak. “Sometimes” gap boshida ham, fe'ldan oldin ham keladi.",
      words: [
        w("board game", "stol o'yini", "🎲"),
        w("puzzle piece", "boshqotirma bo'lagi", "🧩"),
        w("player", "o'yinchi", "🎮"),
        w("point", "ochko"),
        w("cheat", "g'irrom qilmoq"),
      ],
      sentences: [
        s("You must not cheat.", "Siz g'irrom qilmasligingiz kerak.", "cheat", "cheats", "cheating"),
        or(s("We sometimes play board games together.", "Biz ba'zan birga stol o'yinlari o'ynaymiz.", "play", "plays", "playing"), "Sometimes we play board games together.", "Biz birga ba'zan stol o'yinlari o'ynaymiz."),
        s("This player has twenty points.", "Bu o'yinchida yigirma ochko bor.", "has", "have", "is"),
        s("There are a hundred puzzle pieces in the box.", "Qutida yuzta boshqotirma bo'lagi bor.", "are", "is", "am"),
      ],
    },
    {
      title: "Sport anjomlari",
      tip: "“Usually”, “never” fe'ldan oldin, lekin “is”dan keyin keladi: “He usually wears sneakers”, “The referee is never late”.",
      words: [
        w("sneakers", "krossovka", "👟"),
        w("skateboard", "skeytbord", "🛹"),
        w("racket", "raketka", "🏸"),
        w("referee", "hakam"),
        w("match", "uchrashuv (sportda)"),
      ],
      sentences: [
        or(s("He usually wears sneakers.", "U odatda krossovka kiyadi.", "wears", "wear", "wearing"), "Usually he wears sneakers.", "Odatda u krossovka kiyadi."),
        s("How much is this racket?", "Bu raketka qancha turadi?", "much", "many", "old"),
        or(s("Our team can win this match.", "Jamoamiz bu uchrashuvda g'alaba qozona oladi.", "win", "wins", "winning"), "Bu uchrashuvda jamoamiz g'alaba qozona oladi."),
        s("The referee is never late.", "Hakam hech qachon kechikmaydi.", "never", "not", "don't"),
      ],
    },
    {
      title: "Tabiat qo'ynida",
      tip: "“We must walk on the path” — So'qmoqdan yurishimiz kerak. “Mosquito” ko'plikda “mosquitoes” bo'ladi. “Sunglasses” doim ko'plikda turadi.",
      words: [
        w("sunglasses", "quyosh ko'zoynagi", "🕶️"),
        w("mosquito", "chivin", "🦟"),
        w("waterfall", "sharshara", "🏞️"),
        w("path", "so'qmoq"),
        w("rope", "arqon"),
      ],
      sentences: [
        or(s("There is a waterfall near the camp.", "Lager yaqinida sharshara bor.", "is", "are", "has"), "Near the camp there is a waterfall."),
        s("I don't like mosquitoes.", "Men chivinlarni yoqtirmayman.", "don't", "doesn't", "not"),
        s("We must walk on the path.", "Biz so'qmoqdan yurishimiz kerak.", "walk", "walks", "walking"),
        or(s("Do you have a rope and a flashlight?", "Sizda arqon va fonar bormi?", "have", "has", "are"), "Do you have a flashlight and a rope?", "Sizda fonar va arqon bormi?"),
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
      title: "Yaxshiroq, eng yaxshi",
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

  unit(38, "🔭", "Osmon va yulduzlar", "Yer va oy, kelajak va Ulug'bek", [
    {
      title: "Teleskopda",
      tip: "“Far from” — …dan uzoq: “The stars are far from us” — Yulduzlar bizdan uzoq. Taqqoslash: “big” — “bigger than”. “The Earth” — Yer sayyorasi.",
      words: [
        w("telescope", "teleskop", "🔭"),
        w("Earth", "Yer sayyorasi", "🌎"),
        w("astronaut", "kosmonavt", "🧑‍🚀"),
        w("round", "yumaloq"),
        w("far", "uzoq"),
      ],
      sentences: [
        s("The Earth is round.", "Yer yumaloq.", "is", "are", "am"),
        s("The sun is bigger than the Earth.", "Quyosh Yerdan kattaroq.", "bigger", "big", "biggest"),
        s("The stars are very far from us.", "Yulduzlar bizdan juda uzoq.", "from", "than", "at"),
        s("My brother has a telescope.", "Mening akamning teleskopi bor."),
      ],
    },
    {
      title: "Bir kun kelib…",
      tip: "Kelajakni taxmin qilsak, “will” deymiz: “People will live on Mars” — Odamlar Marsda yashaydi. Inkorda “will not”, qisqasi — “won't”.",
      words: [
        w("spaceship", "kosmik kema", "🛸"),
        w("satellite", "sun'iy yo'ldosh", "🛰️"),
        w("land", "qo'nmoq", "🛬"),
        w("one day", "bir kun kelib"),
        w("probably", "ehtimol"),
      ],
      sentences: [
        or(s("One day people will live on Mars.", "Bir kun kelib odamlar Marsda yashaydi.", "live", "lives", "living"), "People will live on Mars one day.", "Odamlar bir kun kelib Marsda yashaydi."),
        or(s("The spaceship will land soon.", "Kosmik kema tez orada qo'nadi.", "will", "is", "does"), "Soon the spaceship will land.", "Tez orada kosmik kema qo'nadi."),
        s("Will you go to the moon?", "Siz oyga borasizmi?", "go", "goes", "going"),
        s("The satellite won't come back.", "Sun'iy yo'ldosh qaytib kelmaydi."),
      ],
    },
    {
      title: "Ulug'bek",
      tip: "Ulug'bek Samarqandda rasadxona qurdirgan va mingdan ortiq yulduzni sanagan. “Build” — “built” — qurdi. “I was born” — Men tug'ilganman.",
      words: [
        w("count", "sanamoq", "🧮"),
        w("astronomer", "astronom", "🌠"),
        w("observatory", "rasadxona"),
        w("thousand", "ming"),
        w("born", "tug'ilgan"),
      ],
      sentences: [
        s("Ulugh Beg was an astronomer.", "Ulug'bek astronom bo'lgan.", "an", "a", "am"),
        or(s("He built an observatory in Samarkand.", "U Samarqandda rasadxona qurgan.", "built", "build", "builds"), "In Samarkand he built an observatory."),
        s("He counted a thousand stars.", "U mingta yulduzni sanagan.", "counted", "count", "counts"),
        s("When were you born?", "Siz qachon tug'ilgansiz?"),
      ],
    },
    {
      title: "Tundan tonggacha",
      tip: "“At night” — tunda, “at midnight” — yarim tunda, lekin “in the morning” — ertalab. “Until” — …gacha: “until midnight” — yarim tungacha.",
      words: [
        w("sunset", "quyosh botishi", "🌇"),
        w("sunrise", "quyosh chiqishi", "🌅"),
        w("midnight", "yarim tun", "🕛"),
        w("shine", "porlamoq"),
        w("until", "…gacha"),
      ],
      sentences: [
        or(s("Let's watch the sunset together.", "Keling, quyosh botishini birga tomosha qilamiz.", "watch", "watches", "watching"), "Keling, birga quyosh botishini tomosha qilamiz.", "Let's together watch the sunset."),
        or(s("The stars shine at night.", "Yulduzlar tunda porlaydi.", "shine", "shines", "shining"), "At night the stars shine.", "Tunda yulduzlar porlaydi."),
        or(s("We waited until midnight.", "Biz yarim tungacha kutdik.", "until", "than", "from"), "Yarim tungacha biz kutdik."),
        s("The sunrise was very beautiful.", "Quyosh chiqishi juda chiroyli edi."),
      ],
    },
  ]),
  unit(53, "🦈", "Rekordlar olami", "Eng tez, eng chuqur va kelajak rejalari", [
    {
      title: "Eng tez, eng kuchli",
      tip: "Qisqa sifatga “-est”, uzuniga “most” qo'shamiz: “the fastest” — eng tez, “the most beautiful” — eng chiroyli. Taqqoslaganda “than” kerak.",
      words: [
        w("shark", "akula", "🦈"),
        w("eagle", "burgut", "🦅"),
        w("snail", "shilliqqurt", "🐌"),
        w("cheetah", "gepard"),
        w("ostrich", "tuyaqush"),
      ],
      sentences: [
        s("The cheetah is the fastest animal.", "Gepard eng tez hayvon.", "fastest", "faster", "fast"),
        s("A snail is slower than a turtle.", "Shilliqqurt toshbaqadan sekinroq.", "slower", "slow", "slowest"),
        s("Is a shark bigger than a whale?", "Akula kitdan kattami?", "bigger", "big", "biggest"),
        s("The eagle is the most beautiful bird.", "Burgut eng chiroyli qush.", "most", "more", "than"),
      ],
    },
    {
      title: "Yer yuzi",
      tip: "“In the world” — dunyoda, dunyodagi: “the highest volcano in the world” — dunyodagi eng baland vulqon. “Deep” — chuqur, “deeper” — chuqurroq.",
      words: [
        w("volcano", "vulqon", "🌋"),
        w("ocean", "okean", "🌊"),
        w("cactus", "kaktus", "🌵"),
        w("deep", "chuqur"),
        w("wide", "keng"),
      ],
      sentences: [
        s("The ocean is deeper than the sea.", "Okean dengizdan chuqurroq.", "deeper", "deep", "deepest"),
        s("This river is very wide.", "Bu daryo juda keng.", "wide", "wider", "widest"),
        s("It is the highest volcano in the world.", "Bu dunyodagi eng baland vulqon.", "highest", "higher", "high"),
        s("This cactus is taller than my father.", "Bu kaktus otamdan balandroq.", "taller", "tall", "tallest"),
      ],
    },
    {
      title: "Kelasi oy",
      tip: "“Be going to” — oldindan rejalashtirilgan ish: “We are going to decorate the room” — Biz xonani bezatmoqchimiz.",
      words: [
        w("fishing", "baliq ovi", "🎣"),
        w("decorate", "bezatmoq", "🎀"),
        w("barbecue", "kabob", "🍢"),
        w("surprise", "kutilmagan sovg'a"),
        w("next month", "keyingi oy"),
      ],
      sentences: [
        s("We are going to decorate the room.", "Biz xonani bezatmoqchimiz.", "going", "go", "goes"),
        s("Are you going to come next month?", "Siz keyingi oyda kelmoqchimisiz?", "going", "go", "went"),
        s("My father is going to make a barbecue.", "Otam kabob tayyorlamoqchi.", "make", "makes", "made"),
        s("It will be a surprise.", "Bu kutilmagan sovg'a bo'ladi.", "will", "is", "are"),
      ],
    },
    {
      title: "Momaqaldiroq",
      tip: "“Will” — kelajak: “It will rain” — Yomg'ir yog'adi. Inkori “won't”: “The lake won't freeze” — Ko'l muzlamaydi. “In an hour” — bir soatdan keyin.",
      words: [
        w("lightning", "chaqmoq", "⚡"),
        w("thunder", "momaqaldiroq", "⛈️"),
        w("temperature", "harorat", "🌡️"),
        w("freeze", "muzlamoq"),
        w("hour", "soat (60 daqiqa)"),
      ],
      sentences: [
        or(s("It will rain in an hour.", "Bir soatdan keyin yomg'ir yog'adi.", "will", "is", "going"), "In an hour it will rain.", "Yomg'ir bir soatdan keyin yog'adi."),
        or(s("The lake won't freeze tonight.", "Bugun kechqurun ko'l muzlamaydi.", "won't", "isn't", "not"), "Tonight the lake won't freeze.", "Ko'l bugun kechqurun muzlamaydi."),
        s("Did you see the lightning?", "Siz chaqmoqni ko'rdingizmi?", "see", "saw", "sees"),
        or(s("The temperature will be higher tomorrow.", "Ertaga harorat balandroq bo'ladi.", "higher", "high", "highest"), "Tomorrow the temperature will be higher.", "Harorat ertaga balandroq bo'ladi."),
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

  unit(39, "🏅", "Musobaqa", "Sport, qanday va qayerdan?", [
    {
      title: "Startga!",
      tip: "Odamni bildirish uchun fe'lga “-er” qo'shamiz: “play” — “player” — o'yinchi, “win” — “winner” — g'olib, “drive” — “driver” — haydovchi.",
      words: [
        w("race", "poyga", "🏁"),
        w("medal", "medal", "🏅"),
        w("stadium", "stadion", "🏟️"),
        w("coach", "murabbiy"),
        w("winner", "g'olib"),
      ],
      sentences: [
        s("The winner got a medal.", "G'olib medal oldi.", "got", "get", "getting"),
        or(s("Our coach is very kind.", "Bizning murabbiyimiz juda mehribon.", "Our", "Us", "We"), "Murabbiyimiz juda mehribon."),
        or(s("The race starts at ten.", "Poyga soat o'nda boshlanadi.", "starts", "start", "starting"), "Soat o'nda poyga boshlanadi."),
        s("There are many people in the stadium.", "Stadionda odam ko'p."),
      ],
    },
    {
      title: "Qanday?",
      tip: "Ish qanday bajarilganini “-ly” bildiradi: “careful” — ehtiyotkor, “carefully” — ehtiyotkorlik bilan. Faqat “good” boshqacha: “She swims well” — U yaxshi suzadi.",
      words: [
        w("quickly", "tezlik bilan", "🐇"),
        w("loudly", "baland ovozda", "📣"),
        w("carefully", "ehtiyotkorlik bilan"),
        w("quietly", "jimgina"),
        w("well", "yaxshi (qanday?)"),
      ],
      sentences: [
        s("She swims well.", "U yaxshi suzadi.", "well", "good", "nice"),
        or(s("Drive carefully, please.", "Ehtiyotkorlik bilan haydang, iltimos.", "carefully", "careful", "care"), "Please drive carefully.", "Iltimos, ehtiyotkorlik bilan haydang."),
        s("They are talking loudly.", "Ular baland ovozda gaplashyapti.", "loudly", "loud", "louder"),
        or(s("He opened the door quietly.", "U eshikni jimgina ochdi."), "He quietly opened the door.", "U jimgina eshikni ochdi."),
      ],
    },
    {
      title: "Qila olardim",
      tip: "“Can” — qila olaman, “could” — qila olardim: “I could swim at five” — Men besh yoshda suza olardim. Inkorda “couldn't”.",
      words: [
        w("skate", "konkida uchmoq", "⛸️"),
        w("ski", "chang'ida uchmoq", "⛷️"),
        w("climb", "tirmashib chiqmoq", "🧗"),
        w("lift", "ko'tarmoq"),
        w("could", "qila olardi"),
      ],
      sentences: [
        or(s("I could swim when I was five.", "Men besh yoshimda suza olardim.", "could", "can", "am"), "When I was five I could swim.", "Besh yoshimda men suza olardim."),
        s("He couldn't lift the box.", "U qutini ko'tara olmadi.", "lift", "lifts", "lifted"),
        s("Can you skate?", "Siz konkida ucha olasizmi?", "skate", "skates", "skating"),
        or(s("We climbed a high mountain last week.", "Biz o'tgan hafta baland toqqa chiqdik."), "Last week we climbed a high mountain.", "O'tgan hafta biz baland toqqa chiqdik."),
      ],
    },
    {
      title: "Ustidan va ichidan",
      tip: "Harakat yo'nalishi: “over the wall” — devor ustidan, “through the tunnel” — tunnel ichidan, “around the lake” — ko'l atrofida.",
      words: [
        w("bridge", "ko'prik", "🌉"),
        w("tunnel", "tunnel", "🛤️"),
        w("over", "ustidan"),
        w("through", "ichidan"),
        w("around", "atrofida"),
      ],
      sentences: [
        s("The horse jumped over the wall.", "Ot devor ustidan sakradi.", "over", "under", "between"),
        s("The train goes through the tunnel.", "Poyezd tunnel ichidan o'tadi.", "through", "above", "between"),
        s("We ran around the lake.", "Biz ko'l atrofida yugurdik.", "ran", "run", "runs"),
        s("There is an old bridge over the river.", "Daryo ustida eski ko'prik bor."),
      ],
    },
  ]),
  unit(54, "🛫", "Yo'l sarguzashti", "Aeroport, kasblar va harakat", [
    {
      title: "Samolyotda",
      tip: "“Have to” — majburiyat: “Passengers have to wait” — Yo'lovchilar kutishi kerak. “Take off” — havoga ko'tarilmoq, o'tgan zamonda “took off”.",
      words: [
        w("flight", "parvoz", "🛫"),
        w("luggage", "yuk (chamadonlar)", "🧳"),
        w("passenger", "yo'lovchi", "💺"),
        w("gate", "chiqish joyi (aeroportda)"),
        w("take off", "havoga ko'tarilmoq"),
      ],
      sentences: [
        s("Passengers have to wait at the gate.", "Yo'lovchilar chiqish joyida kutishi kerak.", "have", "has", "are"),
        s("Our flight is two hours late.", "Parvozimiz ikki soat kechikyapti.", "is", "are", "has"),
        or(s("The plane took off at seven.", "Samolyot soat yettida havoga ko'tarildi.", "took", "takes", "take"), "At seven the plane took off.", "Soat yettida samolyot havoga ko'tarildi."),
        s("Where is your luggage?", "Sizning yukingiz qayerda?", "is", "are", "am"),
      ],
    },
    {
      title: "Qiziqarli kasblar",
      tip: "“I want to be a vet” — Men hayvonlar shifokori bo'lmoqchiman. “Because” — chunki: “because I like animals”.",
      words: [
        w("chef", "oshpaz", "👨‍🍳"),
        w("hairdresser", "sartarosh", "💈"),
        w("mechanic", "mexanik", "🔧"),
        w("lawyer", "advokat"),
        w("vet", "hayvonlar shifokori"),
      ],
      sentences: [
        s("I want to be a vet because I like animals.", "Men hayvonlar shifokori bo'lmoqchiman, chunki hayvonlarni yoqtiraman.", "because", "for", "than"),
        s("Does a chef have to get up early?", "Oshpaz barvaqt turishi kerakmi?", "Does", "Do", "Is"),
        s("The mechanic has to work on Sunday.", "Mexanik yakshanba kuni ishlashi kerak.", "has", "have", "is"),
        s("My cousin is a lawyer.", "Mening amakivachcham advokat.", "is", "are", "am"),
      ],
    },
    {
      title: "Qanday qildi?",
      tip: "“-ly” qo'shilsa, “qanday?”ga javob bo'ladi: “easy” — oson, “easily” — osonlik bilan. “Hard” o'zgarmaydi. “Won” — g'alaba qozondi, “sang” — qo'shiq aytdi.",
      words: [
        w("angrily", "jahl bilan", "😠"),
        w("safely", "eson-omon", "🦺"),
        w("beautifully", "chiroyli qilib", "🌸"),
        w("easily", "osonlik bilan"),
        w("hard", "tirishqoqlik bilan"),
      ],
      sentences: [
        or(s("We came home safely.", "Biz uyga eson-omon keldik.", "came", "come", "comes"), "Biz eson-omon uyga keldik."),
        s("Scientists work hard.", "Olimlar tirishqoqlik bilan ishlaydi.", "work", "works", "working"),
        s("Our team won easily.", "Jamoamiz osonlik bilan g'alaba qozondi.", "easily", "easy", "easier"),
        s("She sang the song beautifully.", "U qo'shiqni chiroyli qilib aytdi.", "beautifully", "beautiful", "better"),
      ],
    },
    {
      title: "Yo'l-yo'lakay",
      tip: "Yo'nalishni bildiramiz: “into” — ichiga, “out of” — ichidan tashqariga, “along” — bo'ylab, “across” — bir tomondan ikkinchi tomonga.",
      words: [
        w("into", "ichiga", "📥"),
        w("out of", "ichidan tashqariga", "📤"),
        w("along", "bo'ylab", "🛤️"),
        w("across", "narigi tomonga"),
        w("towards", "tomon"),
      ],
      sentences: [
        s("The cat jumped into the box.", "Mushuk qutining ichiga sakradi.", "into", "between", "along"),
        s("We walked along the river.", "Biz daryo bo'ylab yurdik.", "along", "into", "between"),
        s("He ran out of the house.", "U uydan yugurib chiqdi.", "out", "into", "along"),
        s("Could you swim across the lake?", "Siz ko'lni suzib o'ta olarmidingiz?", "swim", "swam", "swims"),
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
  unit(40, "🕵️", "Sirli voqea", "Detektiv hikoya: kim, nima, qayerda?", [
    {
      title: "Uyda hech kim yo'q",
      tip: "“Some-” — …dir: “somebody” — kimdir, “something” — nimadir. “No-” — hech: “nobody” — hech kim, “nothing” — hech narsa. “Nobody” bilan “not” ishlatilmaydi.",
      words: [
        w("detective", "detektiv", "🕵️"),
        w("empty", "bo'sh", "📭"),
        w("somebody", "kimdir"),
        w("nobody", "hech kim"),
        w("something", "nimadir"),
        w("nothing", "hech narsa"),
      ],
      sentences: [
        s("There was nobody at home.", "Uyda hech kim yo'q edi.", "nobody", "somebody", "nothing"),
        s("Somebody opened the window.", "Kimdir derazani ochdi.", "opened", "open", "opening"),
        or(s("I have something for you.", "Menda siz uchun nimadir bor.", "something", "nobody", "somebody"), "Siz uchun menda nimadir bor."),
        s("The box was empty.", "Quti bo'sh edi."),
      ],
    },
    {
      title: "Izlar",
      tip: "“Find” — topmoq, “found” — topdi. “Follow” — ortidan bormoq: “Follow me!” — Ortimdan yuring! “Clue” — sirni ochishga yordam beradigan dalil.",
      words: [
        w("footprint", "oyoq izi", "👣"),
        w("clue", "dalil", "🔍"),
        w("thief", "o'g'ri", "🦹"),
        w("found", "topdi"),
        w("follow", "ortidan bormoq"),
      ],
      sentences: [
        s("The detective found a clue.", "Detektiv dalil topdi.", "found", "find", "finding"),
        s("Follow the footprints!", "Oyoq izlari ortidan boring!", "Follow", "Follows", "Following"),
        s("Where did you find the key?", "Siz kalitni qayerdan topdingiz?", "find", "found", "finds"),
        or(s("The thief ran into the forest.", "O'g'ri o'rmonga yugurib kirdi."), "O'g'ri yugurib o'rmonga kirdi."),
      ],
    },
    {
      title: "Eshik ortidagi ovoz",
      tip: "“Hear” — “heard” — eshitdi, “feel” — “felt” — his qildi. “I was sleeping when I heard a voice” — Ovoz eshitganimda uxlayotgan edim.",
      words: [
        w("shadow", "soya", "👤"),
        w("voice", "ovoz", "🗣️"),
        w("hide", "yashirinmoq", "🙈"),
        w("heard", "eshitdi"),
        w("felt", "his qildi"),
      ],
      sentences: [
        or(s("I heard a voice behind the door.", "Men eshik ortida ovoz eshitdim.", "heard", "hear", "hears"), "Eshik ortida men ovoz eshitdim."),
        or(s("The cat is hiding under the bed.", "Mushuk karavot tagida yashirinyapti.", "hiding", "hides", "hide"), "Mushuk karavotning tagida yashirinyapti."),
        s("She was afraid of her shadow.", "U o'z soyasidan qo'rqdi.", "was", "were", "did"),
        s("I felt very happy.", "Men o'zimni juda baxtli his qildim."),
      ],
    },
    {
      title: "Sir ochildi",
      tip: "Hikoya shunday tugaydi: “Finally the detective found the treasure” — Nihoyat detektiv xazinani topdi. “Keep a secret” — sir saqlamoq, “tell the truth” — haqiqatni aytmoq.",
      words: [
        w("treasure", "xazina", "💰"),
        w("secret", "sir", "🤐"),
        w("solve", "yechmoq (jumboqni)", "🧩"),
        w("truth", "haqiqat"),
        w("keep", "saqlamoq"),
      ],
      sentences: [
        or(s("Finally the detective found the treasure.", "Nihoyat detektiv xazinani topdi.", "found", "find", "finding"), "The detective finally found the treasure.", "Detektiv nihoyat xazinani topdi."),
        s("Can you keep a secret?", "Siz sir saqlay olasizmi?", "keep", "keeps", "keeping"),
        s("You must tell the truth.", "Siz haqiqatni aytishingiz kerak.", "tell", "tells", "telling"),
        s("What was in the old box?", "Eski qutida nima bor edi?"),
      ],
    },
  ]),
  unit(55, "🧚", "Ertaklar olami", "Ertak qahramonlari va qiziqarli voqealar", [
    {
      title: "Bir bor ekan…",
      tip: "Ertak boshi: “Once upon a time there was a prince” — Bir bor ekan, bir yo'q ekan, bir shahzoda bo'lgan ekan.",
      words: [
        w("prince", "shahzoda", "🤴"),
        w("fairy", "pari", "🧚"),
        w("crown", "toj", "👑"),
        w("giant", "dev"),
        w("once upon a time", "bir bor ekan, bir yo'q ekan"),
      ],
      sentences: [
        s("Once upon a time there was a prince.", "Bir bor ekan, bir yo'q ekan, bir shahzoda bo'lgan ekan.", "was", "were", "is"),
        or(s("The giant was sleeping when the prince came.", "Shahzoda kelganda dev uxlayotgan edi.", "sleeping", "slept", "sleeps"), "When the prince came the giant was sleeping.", "Dev shahzoda kelganda uxlayotgan edi."),
        s("Somebody took the crown.", "Kimdir tojni olib ketdi.", "Somebody", "Nobody", "Something"),
        s("The fairy helped them.", "Pari ularga yordam berdi.", "them", "they", "he"),
      ],
    },
    {
      title: "Afandi latifalari",
      tip: "“Why?” — Nega? “So” — shuning uchun, “but” — lekin: “He was old but very wise” — U keksa, lekin juda dono edi. “Sell” — sotmoq, “sold” — sotdi.",
      words: [
        w("donkey", "eshak", "🐴"),
        w("joke", "latifa", "😂"),
        w("pocket", "cho'ntak", "👖"),
        w("wise", "dono"),
        w("sell", "sotmoq"),
      ],
      sentences: [
        or(s("Why is he selling his donkey?", "Nega u eshagini sotyapti?", "Why", "Who", "What"), "U nega eshagini sotyapti?"),
        s("Everyone laughed at his joke.", "Hamma uning latifasiga kuldi.", "laughed", "laugh", "laughs"),
        s("His pocket was empty, so he went home.", "Uning cho'ntagi bo'sh edi, shuning uchun uyga ketdi.", "so", "but", "because"),
        s("He was old but very wise.", "U keksa, lekin juda dono edi.", "but", "so", "because"),
      ],
    },
    {
      title: "O'rmonda adashdik",
      tip: "“Lost” — adashib qolgan: “We were lost” — Biz adashib qoldik. Davom etayotgan ish ustiga boshqasi tushsa, “when” deymiz: “We were walking when we heard an owl”.",
      words: [
        w("fox", "tulki", "🦊"),
        w("owl", "boyo'g'li", "🦉"),
        w("hedgehog", "tipratikan", "🦔"),
        w("lost", "adashib qolgan"),
        w("scream", "qichqirmoq"),
      ],
      sentences: [
        s("We were lost in the forest.", "Biz o'rmonda adashib qoldik.", "were", "was", "are"),
        or(s("Suddenly we heard an owl.", "To'satdan biz boyo'g'lini eshitdik.", "heard", "hear", "hears"), "We suddenly heard an owl."),
        or(s("A fox was hiding behind the tree.", "Daraxt orqasida tulki yashirinib turgan edi.", "hiding", "hides", "hide"), "Tulki daraxt orqasida yashirinib turgan edi."),
        s("Nobody screamed.", "Hech kim qichqirmadi.", "Nobody", "Nothing", "Never"),
      ],
    },
    {
      title: "Ertakning oxiri",
      tip: "Ertak shunday tugaydi: “They lived happily ever after” — Ular murod-maqsadiga yetibdi. “Got” — oldi, “found” — topdi.",
      words: [
        w("wedding", "to'y", "💒"),
        w("feast", "ziyofat", "🍖"),
        w("honest", "rostgo'y", "😇"),
        w("greedy", "ochko'z"),
        w("happily ever after", "murod-maqsadiga yetib"),
      ],
      sentences: [
        s("They lived happily ever after.", "Ular murod-maqsadiga yetibdi.", "lived", "live", "lives"),
        s("The greedy man got nothing.", "Ochko'z odam hech narsa olmadi.", "nothing", "nobody", "something"),
        or(s("Finally the honest boy found the treasure.", "Nihoyat rostgo'y bola xazinani topdi.", "found", "find", "finds"), "The honest boy finally found the treasure."),
        s("The feast was in the garden.", "Ziyofat bog'da bo'ldi.", "was", "were", "are"),
      ],
    },
  ]),
];
