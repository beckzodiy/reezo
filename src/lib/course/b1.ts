// Units 21 to 30. How a lesson is written is explained in make.ts

import { or, s, unit, w } from "./make";

export const B1 = [
  unit(21, "🧭", "Tajriba", "Hayotda nimalarni ko'rganingizni aytish", [
    {
      title: "Hech ko'rganmisiz?",
      tip: "Hayotiy tajribani “have” va fe'lning uchinchi shakli bilan aytamiz: “Have you ever seen a lion?” — Hech sher ko'rganmisiz? “See” — “saw” — “seen”, “be” — “was” — “been”.",
      words: [
        w("camel", "tuya", "🐪"),
        w("ship", "kema", "🚢"),
        w("snake", "ilon", "🐍"),
        w("ever", "hech"),
        w("seen", "ko'rgan"),
        w("been", "bo'lgan"),
      ],
      sentences: [
        s("Have you ever seen a camel?", "Siz hech tuya ko'rganmisiz?", "seen", "saw", "see"),
        or(s("Have you ever been to Bukhara?", "Siz hech Buxoroda bo'lganmisiz?", "been", "was", "go"), "Siz Buxoroda hech bo'lganmisiz?"),
        s("She has seen a snake.", "U ilon ko'rgan.", "has", "have", "is"),
        or(s("I have never been on a ship.", "Men hech qachon kemada bo'lmaganman.", "been", "be", "was"), "Men kemada hech qachon bo'lmaganman."),
      ],
    },
    {
      title: "Allaqachon yoki hali",
      tip: "“Already” — allaqachon, “just” — hozirgina, “yet” — hali: “I haven't eaten yet” — Men hali ovqatlanmadim. “Done” — qilgan, “broken” — sindirgan, “lost” — yo'qotgan.",
      words: [
        w("glasses", "ko'zoynak", "👓"),
        w("wallet", "hamyon", "👛"),
        w("cup", "piyola", "🍵"),
        w("already", "allaqachon"),
        w("yet", "hali"),
        w("just", "hozirgina"),
      ],
      sentences: [
        or(
          s("I have already done my homework.", "Men uy vazifamni allaqachon qildim.", "done", "did", "do"),
          "I have done my homework already.",
          "Men allaqachon uy vazifamni qildim."
        ),
        or(s("I haven't eaten yet.", "Men hali ovqatlanmadim.", "yet", "already", "never"), "I haven't yet eaten."),
        or(s("She has just broken a cup.", "U hozirgina piyolani sindirdi.", "broken", "break", "breaks"), "U piyolani hozirgina sindirdi."),
        s("I have lost my wallet.", "Men hamyonimni yo'qotib qo'ydim.", "lost", "lose", "loses"),
      ],
    },
    {
      title: "Qachondan beri?",
      tip: "“For” — qancha davom etgani: “for two years” — ikki yildan beri. “Since” — qachon boshlangani: “since March” — martdan beri. “How long” — qancha vaqtdan beri, “know” — “known”.",
      words: [
        w("chess", "shaxmat", "♟️"),
        w("violin", "skripka", "🎻"),
        w("year", "yil"),
        w("month", "oy"),
        w("since", "…dan beri"),
        w("know", "bilmoq"),
      ],
      sentences: [
        or(
          s("I have played chess for two years.", "Men ikki yildan beri shaxmat o'ynayman.", "for", "since", "at"),
          "For two years I have played chess.",
          "Men shaxmat ikki yildan beri o'ynayman."
        ),
        or(
          s("We have lived here since March.", "Biz martdan beri shu yerda yashaymiz.", "since", "for", "on"),
          "Since March we have lived here.",
          "Biz shu yerda martdan beri yashaymiz."
        ),
        or(s("She has known Ali for a year.", "U Alini bir yildan beri taniydi.", "known", "knows", "know"), "U bir yildan beri Alini taniydi."),
        or(s("How long have you lived here?", "Siz qachondan beri shu yerda yashaysiz?"), "Siz shu yerda qachondan beri yashaysiz?"),
      ],
    },
    {
      title: "Necha marta?",
      tip: "Aniq vaqt aytilsa, oddiy o'tgan zamon ishlatamiz: “I went two days ago”. Vaqt aytilmasa, “have” kerak: “I have been there” — Men u yerda bo'lganman.",
      words: [
        w("theater", "teatr", "🎭"),
        w("concert", "konsert", "🎼"),
        w("diary", "kundalik", "📔"),
        w("once", "bir marta"),
        w("twice", "ikki marta"),
        w("ago", "oldin"),
      ],
      sentences: [
        or(s("I have been to the theater twice.", "Men teatrda ikki marta bo'lganman.", "been", "went", "go"), "Men ikki marta teatrda bo'lganman."),
        or(
          s("We went to a concert two days ago.", "Biz ikki kun oldin konsertga bordik.", "went", "been", "gone"),
          "Two days ago we went to a concert.",
          "Biz konsertga ikki kun oldin bordik."
        ),
        or(
          s("I saw this film a year ago.", "Men bu filmni bir yil oldin ko'rganman.", "ago", "since", "yet"),
          "A year ago I saw this film.",
          "Men bir yil oldin bu filmni ko'rganman."
        ),
        or(
          s("She writes in her diary every day.", "U har kuni kundaligiga yozadi."),
          "Every day she writes in her diary.",
          "Har kuni u kundaligiga yozadi.",
          "U kundaligiga har kuni yozadi."
        ),
      ],
    },
  ]),

  unit(22, "📱", "Texnologiya", "Telefon, internet va xavfsizlik", [
    {
      title: "Telefonda",
      tip: "“Send” — yubormoq, “sent” — yubordi. Kimga yuborilgani oldida “to” turadi: “I sent a photo to Ali” — Men Aliga surat yubordim.",
      words: [
        w("message", "xabar", "💬"),
        w("battery", "batareya", "🔋"),
        w("charge", "zaryadlamoq", "🔌"),
        w("send", "yubormoq", "📤"),
        w("answer", "javob bermoq"),
        w("new", "yangi"),
      ],
      sentences: [
        s("I sent a message to my friend.", "Men do'stimga xabar yubordim.", "sent", "send", "sends"),
        s("I have to charge my phone.", "Men telefonimni zaryadlashim kerak.", "charge", "charges", "charging"),
        s("Why didn't you answer?", "Siz nega javob bermadingiz?", "answer", "answered", "answers"),
        s("My phone needs a new battery.", "Mening telefonimga yangi batareya kerak.", "needs", "need", "needing"),
      ],
    },
    {
      title: "Internetda",
      tip: "“Search”dan keyin “for” keladi: “search for a song” — qo'shiq qidirmoq. “Share” — ulashmoq. Parolingizni esa hatto do'stingiz bilan ham ulashmang!",
      words: [
        w("internet", "internet", "🌐"),
        w("password", "parol", "🔐"),
        w("search", "qidirmoq", "🔎"),
        w("download", "yuklab olmoq", "📥"),
        w("website", "veb-sayt"),
        w("share", "ulashmoq"),
      ],
      sentences: [
        or(s("Never share your password.", "Parolingizni hech qachon ulashmang.", "Never", "Ever", "No"), "Hech qachon parolingizni ulashmang."),
        s("I am searching for a good website.", "Men yaxshi veb-sayt qidiryapman.", "for", "at", "on"),
        s("Can you download this game?", "Siz bu o'yinni yuklab bera olasizmi?", "download", "downloads", "downloading"),
        or(s("The internet is very slow today.", "Bugun internet juda sekin."), "Today the internet is very slow.", "Internet bugun juda sekin."),
      ],
    },
    {
      title: "Xavfsiz bo'laylik",
      tip: "“If” — agar: “If you are sad, tell me” — Agar xafa bo'lsangiz, menga ayting. “Online” — internetda. Internetda notanish odam yozsa, kattalarga ayting!",
      words: [
        w("stranger", "notanish odam", "👤"),
        w("safe", "xavfsiz", "🛡️"),
        w("block", "bloklamoq", "⛔"),
        w("tell", "aytmoq"),
        w("if", "agar"),
      ],
      sentences: [
        or(
          s("Don't talk to strangers online.", "Internetda notanish odamlar bilan gaplashmang.", "to", "at", "on"),
          "Don't talk online to strangers.",
          "Notanish odamlar bilan internetda gaplashmang."
        ),
        s("Is this website safe?", "Bu veb-sayt xavfsizmi?", "Is", "Are", "Does"),
        or(s("If you are afraid, tell your parents.", "Agar qo'rqsangiz, ota-onangizga ayting.", "If", "So", "But"), "Tell your parents if you are afraid."),
        s("You can block this stranger.", "Siz bu notanish odamni bloklashingiz mumkin."),
      ],
    },
    {
      title: "Kompyuterda",
      tip: "Sifat oldidagi “too” — haddan tashqari: “too hot” — haddan tashqari issiq. “Enough” — yetarli. “Turn off” — o'chirmoq, “turn on” — yoqmoq.",
      words: [
        w("computer", "kompyuter", "🖥️"),
        w("keyboard", "klaviatura", "⌨️"),
        w("mouse", "sichqoncha", "🖱️"),
        w("screen", "ekran"),
        w("enough", "yetarli"),
        w("turn off", "o'chirmoq"),
      ],
      sentences: [
        s("This game is too difficult.", "Bu o'yin haddan tashqari qiyin.", "too", "enough", "much"),
        or(
          s("Turn off the computer, please.", "Kompyuterni o'chiring, iltimos.", "off", "at", "by"),
          "Please turn off the computer.",
          "Turn the computer off, please.",
          "Please turn the computer off.",
          "Iltimos, kompyuterni o'chiring."
        ),
        s("Don't sit too near the screen.", "Ekranga juda yaqin o'tirmang.", "too", "enough", "any"),
        or(s("You have played enough today.", "Siz bugun yetarlicha o'ynadingiz."), "Today you have played enough."),
      ],
    },
  ]),

  unit(23, "🩺", "Maslahat", "Maslahat berish va sog'liq haqida gapirish", [
    {
      title: "Nima qilish kerak?",
      tip: "Maslahatni “should” bilan beramiz: “You should rest” — Dam olishingiz kerak. “Shouldn't” — kerak emas. “I have a headache” — Boshim og'riyapti.",
      words: [
        w("headache", "bosh og'rig'i", "🤕"),
        w("fever", "isitma", "🌡️"),
        w("cough", "yo'tal", "😷"),
        w("should", "kerak (maslahat)"),
        w("advice", "maslahat"),
      ],
      sentences: [
        s("You should see a doctor.", "Siz shifokorga ko'rinishingiz kerak.", "see", "sees", "seeing"),
        s("She has a fever.", "Uning isitmasi bor.", "has", "have", "is"),
        s("You shouldn't drink cold water.", "Siz sovuq suv ichmasligingiz kerak.", "shouldn't", "aren't", "isn't"),
        s("Thank you for your advice.", "Maslahatingiz uchun rahmat.", "for", "to", "at"),
      ],
    },
    {
      title: "Nima bo'ldi?",
      tip: "“What happened?” — Nima bo'ldi? Shoshilinch paytda: “Call an ambulance!” — Tez yordam chaqiring! “Be careful on the stairs” — Zinapoyada ehtiyot bo'ling.",
      words: [
        w("ambulance", "tez yordam", "🚑"),
        w("injection", "ukol", "💉"),
        w("bone", "suyak", "🦴"),
        w("fell", "yiqildi"),
        w("broke", "sindirdi"),
        w("careful", "ehtiyotkor"),
      ],
      sentences: [
        or(s("What happened to your hand?", "Qo'lingizga nima bo'ldi?", "happened", "happen", "happens"), "Nima bo'ldi qo'lingizga?"),
        s("Call an ambulance!", "Tez yordam chaqiring!", "an", "a", "any"),
        s("He fell and broke his leg.", "U yiqildi va oyog'ini sindirdi.", "broke", "breaks", "break"),
        s("Be careful on the stairs!", "Zinapoyada ehtiyot bo'ling!"),
      ],
    },
    {
      title: "Foydali odatlar",
      tip: "“Without” — “with”ning teskarisi: “without sugar” — shakarsiz. “Tooth” — tish, “teeth” — tishlar: “brush your teeth” — tishingizni yuving.",
      words: [
        w("salad", "salat", "🥗"),
        w("exercise", "badantarbiya qilmoq", "🏋️"),
        w("nuts", "yong'oq", "🥜"),
        w("sugar", "shakar"),
        w("healthy", "foydali"),
        w("without", "…siz"),
      ],
      sentences: [
        s("I drink tea without sugar.", "Men choyni shakarsiz ichaman.", "without", "between", "above"),
        s("Salad is healthier than cake.", "Salat tortdan foydaliroq.", "healthier", "healthy", "healthiest"),
        or(
          s("You should brush your teeth twice a day.", "Siz kuniga ikki marta tishingizni yuvishingiz kerak.", "twice", "two", "ten"),
          "Twice a day you should brush your teeth.",
          "Siz tishingizni kuniga ikki marta yuvishingiz kerak."
        ),
        or(s("We exercise every morning.", "Biz har kuni ertalab badantarbiya qilamiz."), "Every morning we exercise."),
      ],
    },
    {
      title: "O'zimiz uddalaymiz",
      tip: "“Myself” — o'zim yoki o'zimni, “yourself” — o'zingiz yoki o'zingizni. Kimdir xavfli ish qilsa, “Be careful!” deymiz: “Be careful with the knife!”",
      words: [
        w("knife", "pichoq", "🔪"),
        w("cut", "kesmoq", "✂️"),
        w("mirror", "ko'zgu"),
        w("myself", "o'zim"),
        w("yourself", "o'zingiz"),
        w("look after", "g'amxo'rlik qilmoq"),
      ],
      sentences: [
        or(
          s("I saw myself in the mirror.", "Men ko'zguda o'zimni ko'rdim.", "myself", "yourself", "his"),
          "In the mirror I saw myself.",
          "Men o'zimni ko'zguda ko'rdim."
        ),
        s("Look after yourself!", "O'zingizni ehtiyot qiling!", "after", "for", "on"),
        or(s("I can cut the apple myself.", "Men olmani o'zim kesa olaman.", "cut", "cuts", "cutting"), "I myself can cut the apple.", "Men o'zim olmani kesa olaman."),
        s("Be careful with the knife!", "Pichoq bilan ehtiyot bo'ling!", "with", "for", "by"),
      ],
    },
  ]),

  unit(24, "🌍", "Tabiat", "Ekologiya, yovvoyi hayvonlar va ob-havo", [
    {
      title: "Agar daraxt eksak…",
      tip: "Kelajak haqida gapirsak ham, “if”dan keyin hozirgi zamon keladi: “If it rains, we will stay home” — Agar yomg'ir yog'sa, uyda qolamiz. “Leaf” — barg, “leaves” — barglar.",
      words: [
        w("planet", "sayyora", "🌏"),
        w("leaf", "barg", "🍃"),
        w("plant", "ekmoq", "🌱"),
        w("air", "havo"),
        w("protect", "asramoq"),
      ],
      sentences: [
        or(s("If it rains, we will stay home.", "Agar yomg'ir yog'sa, biz uyda qolamiz.", "rains", "rain", "raining"), "We will stay home if it rains."),
        s("We must protect our planet.", "Biz sayyoramizni asrashimiz kerak.", "protect", "protects", "protecting"),
        or(
          s("If we plant trees, the air will be clean.", "Agar biz daraxt eksak, havo toza bo'ladi.", "be", "is", "are"),
          "The air will be clean if we plant trees."
        ),
        or(s("The leaves are red in autumn.", "Kuzda barglar qizil bo'ladi.", "are", "is", "am"), "In autumn the leaves are red.", "Barglar kuzda qizil bo'ladi."),
      ],
    },
    {
      title: "Chiqindi kamaysin",
      tip: "“Re-” — qayta degani: “recycle” — qayta ishlamoq, “rewrite” — qayta yozmoq. “Good for” — … uchun foydali, “bad for” — … uchun zararli.",
      words: [
        w("recycle", "qayta ishlamoq", "♻️"),
        w("paper", "qog'oz", "📄"),
        w("bottle", "butilka", "🧴"),
        w("plastic", "plastik"),
        w("throw", "tashlamoq"),
        w("instead of", "o'rniga"),
      ],
      sentences: [
        or(s("Don't throw paper on the floor.", "Qog'ozni polga tashlamang.", "throw", "throws", "throwing"), "Polga qog'ozni tashlamang."),
        s("You can recycle this bottle.", "Bu butilkani qayta ishlash mumkin.", "can", "are", "have"),
        or(
          s("I drink water instead of juice.", "Men sharbat o'rniga suv ichaman.", "instead", "between", "next"),
          "Instead of juice I drink water."
        ),
        s("Plastic is bad for fish.", "Plastik baliqlar uchun zararli.", "for", "with", "by"),
      ],
    },
    {
      title: "Yovvoyi hayvonlar",
      tip: "“Can't” — qila olmaydi: “Penguins can't fly” — Pingvinlar ucha olmaydi. “Feed” — ovqat bermoq: “Don't feed the bears!” — Ayiqlarga ovqat bermang!",
      words: [
        w("bear", "ayiq", "🐻"),
        w("penguin", "pingvin", "🐧"),
        w("tiger", "yo'lbars", "🐯"),
        w("monkey", "maymun", "🐒"),
        w("wild", "yovvoyi"),
        w("dangerous", "xavfli"),
      ],
      sentences: [
        s("Penguins can't fly.", "Pingvinlar ucha olmaydi.", "can't", "aren't", "isn't"),
        s("Tigers are dangerous animals.", "Yo'lbarslar xavfli hayvonlar.", "are", "is", "am"),
        or(
          s("Monkeys live in the forest.", "Maymunlar o'rmonda yashaydi.", "live", "lives", "living"),
          "O'rmonda maymunlar yashaydi."
        ),
        s("Don't feed wild animals.", "Yovvoyi hayvonlarga ovqat bermang."),
      ],
    },
    {
      title: "Ob-havo ma'lumoti",
      tip: "Haroratni “degrees” bilan aytamiz: “It is twenty degrees” — Havo yigirma daraja. “Windy” — shamolli, “wind” — shamolning o'zi.",
      words: [
        w("cloud", "bulut", "☁️"),
        w("wind", "shamol", "🌬️"),
        w("rainbow", "kamalak", "🌈"),
        w("sky", "osmon"),
        w("ice", "muz"),
        w("degree", "daraja"),
      ],
      sentences: [
        or(s("There is a rainbow in the sky.", "Osmonda kamalak bor.", "is", "are", "am"), "In the sky there is a rainbow."),
        or(s("It will be ten degrees tomorrow.", "Ertaga o'n daraja bo'ladi.", "be", "is", "are"), "Tomorrow it will be ten degrees."),
        or(s("The wind is very strong today.", "Bugun shamol juda kuchli."), "Today the wind is very strong.", "Shamol bugun juda kuchli."),
        or(s("There is ice on the river.", "Daryoda muz bor."), "On the river there is ice."),
      ],
    },
  ]),

  unit(25, "👩‍🍳", "Oshxonada", "Retsept, miqdor va restoranda buyurtma", [
    {
      title: "Retsept",
      tip: "Retseptda buyruq fe'llari ishlatiladi: “add” — qo'shing, “mix” — aralashtiring, “cut” — to'g'rang. “Some salt” — ozgina tuz.",
      words: [
        w("salt", "tuz", "🧂"),
        w("cheese", "pishloq", "🧀"),
        w("corn", "makkajo'xori", "🌽"),
        w("flour", "un"),
        w("add", "qo'shmoq"),
        w("mix", "aralashtirmoq"),
      ],
      sentences: [
        or(
          s("Add some salt to the soup.", "Sho'rvaga ozgina tuz qo'shing.", "some", "a", "an"),
          "Ozgina tuz sho'rvaga qo'shing."
        ),
        or(
          s("Mix the flour with two eggs.", "Unni ikkita tuxum bilan aralashtiring.", "with", "by", "at"),
          "Mix two eggs with the flour.",
          "Ikkita tuxum bilan unni aralashtiring."
        ),
        or(s("First cut the carrots.", "Avval sabzini to'g'rang.", "cut", "cuts", "cutting"), "Cut the carrots first.", "Sabzini avval to'g'rang."),
        s("I like bread with cheese.", "Men pishloqli nonni yoqtiraman."),
      ],
    },
    {
      title: "Ko'p va oz",
      tip: "Sanab bo'ladigan narsada “many” va “a few”: “a few eggs” — bir-ikkita tuxum. Sanab bo'lmaydiganida “much” va “a little”: “a little milk” — ozgina sut.",
      words: [
        w("honey", "asal", "🍯"),
        w("chocolate", "shokolad", "🍫"),
        w("lemon", "limon", "🍋"),
        w("a few", "bir-ikkita"),
        w("a little", "ozgina"),
        w("how many", "nechta"),
      ],
      sentences: [
        s("How many eggs do we need?", "Bizga nechta tuxum kerak?", "many", "much", "old"),
        or(s("There is a little honey in my tea.", "Mening choyimda ozgina asal bor.", "little", "few", "many"), "In my tea there is a little honey."),
        or(s("We have a few lemons at home.", "Uyda bir-ikkita limonimiz bor.", "few", "little", "much"), "At home we have a few lemons."),
        s("How much chocolate did you eat?", "Siz qancha shokolad yedingiz?", "much", "many", "few"),
      ],
    },
    {
      title: "Restoranda",
      tip: "“Can I have …?” — …ni bersangiz. “Could” undan ham muloyimroq: “Could we have the bill?” — Hisobni keltira olasizmi? “Ready” — tayyor, “forgot” — unutdi.",
      words: [
        w("menu", "menyu", "📋"),
        w("waiter", "ofitsiant", "🤵"),
        w("bill", "hisob", "🧾"),
        w("fork", "vilka", "🍴"),
        w("order", "buyurtma bermoq"),
        w("dessert", "shirinlik"),
      ],
      sentences: [
        or(
          s("Can I have the menu, please?", "Menyuni bersangiz, iltimos.", "have", "has", "having"),
          "Can I please have the menu?",
          "Iltimos, menyuni bersangiz."
        ),
        s("Are you ready to order?", "Siz buyurtma berishga tayyormisiz?", "to", "at", "by"),
        s("The waiter forgot our dessert.", "Ofitsiant shirinligimizni unutdi.", "forgot", "forget", "forgets"),
        or(
          s("Could we have the bill, please?", "Hisobni keltira olasizmi, iltimos?"),
          "Could we please have the bill?",
          "Iltimos, hisobni keltira olasizmi?"
        ),
      ],
    },
    {
      title: "Ta'mi qanday?",
      tip: "Ta'm va hid haqida “taste” va “smell” deymiz: “It tastes good” — Mazali, “It smells good” — Yaxshi hid kelyapti.",
      words: [
        w("pepper", "qalampir", "🌶️"),
        w("sweet", "shirin", "🍭"),
        w("popcorn", "popkorn", "🍿"),
        w("spicy", "achchiq"),
        w("sour", "nordon"),
        w("smell", "hid taratmoq"),
      ],
      sentences: [
        s("This soup is too spicy.", "Bu sho'rva haddan tashqari achchiq.", "too", "enough", "any"),
        s("The cake smells good.", "Tortdan yaxshi hid kelyapti.", "smells", "smell", "smelling"),
        or(
          s("Lemons are sour, but honey is sweet.", "Limon nordon, lekin asal shirin.", "but", "because", "so"),
          "Honey is sweet, but lemons are sour.",
          "Asal shirin, lekin limon nordon."
        ),
        s("Does the popcorn taste good?", "Popkorn mazalimi?", "Does", "Is", "Are"),
      ],
    },
  ]),

  unit(26, "🎬", "Kino va kitoblar", "Fikr bildirish va tavsiya qilish", [
    {
      title: "Menimcha",
      tip: "Fikrimizni “I think” — menimcha bilan boshlaymiz. “I agree” — fikringizga qo'shilaman, “I don't agree” — qo'shilmayman. “I am agree” deyish xato!",
      words: [
        w("cartoon", "multfilm", "🐭"),
        w("scary", "qo'rqinchli", "👻"),
        w("funny", "kulgili", "🤡"),
        w("boring", "zerikarli"),
        w("agree", "fikrga qo'shilmoq"),
      ],
      sentences: [
        s("I think this cartoon is funny.", "Menimcha, bu multfilm kulgili.", "think", "thinks", "thinking"),
        s("I don't agree with you.", "Men fikringizga qo'shilmayman.", "don't", "am", "not"),
        or(
          s("The film was scary but interesting.", "Film qo'rqinchli, lekin qiziqarli edi.", "but", "because", "than"),
          "The film was interesting but scary.",
          "Film qiziqarli, lekin qo'rqinchli edi."
        ),
        s("Is the book boring?", "Kitob zerikarlimi?", "Is", "Does", "Are"),
      ],
    },
    {
      title: "Zerikarli yoki zerikkan?",
      tip: "“-ing” narsa haqida, “-ed” odam haqida: “The film is boring” — Film zerikarli, “I am bored” — Men zerikdim. “Interested”dan keyin “in” keladi.",
      words: [
        w("bored", "zerikkan", "😒"),
        w("excited", "hayajonlangan", "🤩"),
        w("worried", "xavotirda", "😟"),
        w("exciting", "hayajonli"),
        w("interested", "qiziqqan"),
      ],
      sentences: [
        s("I am bored at home.", "Men uyda zerikdim.", "bored", "boring", "bore"),
        s("The game was very exciting.", "O'yin juda hayajonli edi.", "exciting", "excited", "excites"),
        s("Are you interested in music?", "Siz musiqaga qiziqasizmi?", "in", "at", "for"),
        s("My mother is worried.", "Mening onam xavotirda."),
      ],
    },
    {
      title: "Qaysi biri?",
      tip: "Ikki gapni “who” yoki “which” bog'laydi: odam uchun “who”, narsa uchun “which”. “The boy who won” — yutgan bola, “the book which I read” — men o'qigan kitob.",
      words: [
        w("hero", "qahramon", "🦸"),
        w("dragon", "ajdaho", "🐉"),
        w("princess", "malika", "👸"),
        w("king", "shoh", "👑"),
        w("writer", "yozuvchi"),
        w("which", "qaysi"),
      ],
      sentences: [
        s("I like books which are funny.", "Men kulgili kitoblarni yoqtiraman.", "which", "who", "what"),
        s("The king who lived here was very old.", "Bu yerda yashagan shoh juda keksa edi.", "who", "which", "what"),
        s("Which film do you like?", "Siz qaysi filmni yoqtirasiz?", "Which", "Who", "Where"),
        s("The hero is stronger than the dragon.", "Qahramon ajdahodan kuchliroq.", "stronger", "strong", "strongest"),
      ],
    },
    {
      title: "Tavsiya qilaman",
      tip: "“What is it about?” — U nima haqida? Yoqqan narsani shunday tavsiya qilamiz: “I recommend it to everyone” — Uni hammaga tavsiya qilaman.",
      words: [
        w("page", "sahifa", "📃"),
        w("ending", "yakun", "🔚"),
        w("magic", "sehrli", "✨"),
        w("about", "haqida"),
        w("recommend", "tavsiya qilmoq"),
      ],
      sentences: [
        s("What is the book about?", "Kitob nima haqida?", "about", "with", "from"),
        s("It is about a magic tree.", "U sehrli daraxt haqida."),
        or(
          s("I recommend this film to everyone.", "Men bu filmni hammaga tavsiya qilaman.", "recommend", "recommends", "recommending"),
          "Men hammaga bu filmni tavsiya qilaman."
        ),
        s("I didn't like the ending.", "Menga yakuni yoqmadi.", "like", "liked", "likes"),
      ],
    },
  ]),

  unit(27, "🎓", "Maktab va xotiralar", "Fanlar, imtihon va avvalgi odatlar", [
    {
      title: "Fanlar",
      tip: "“Good at” — …dan kuchli: “I am good at math” — Men matematikadan kuchliman. “At”dan keyin fe'l “-ing” oladi: “good at drawing” — rasm chizishga usta.",
      words: [
        w("math", "matematika", "➗"),
        w("science", "tabiiy fan", "🔬"),
        w("history", "tarix", "⚔️"),
        w("geography", "geografiya", "🧭"),
        w("subject", "o'quv fani"),
        w("Monday", "dushanba"),
      ],
      sentences: [
        s("I am good at math.", "Men matematikadan kuchliman.", "at", "of", "on"),
        s("What is your favorite subject?", "Sizning sevimli faningiz qaysi?", "favorite", "more", "than"),
        s("History is more interesting than geography.", "Tarix geografiyadan qiziqarliroq.", "more", "most", "much"),
        or(
          s("We have science on Monday.", "Dushanba kuni bizda tabiiy fan bor.", "on", "in", "at"),
          "On Monday we have science.",
          "Bizda dushanba kuni tabiiy fan bor."
        ),
      ],
    },
    {
      title: "Imtihon",
      tip: "“Pass an exam” — imtihondan o'tmoq, “fail” — yiqilmoq. “Get” — olmoq, o'tgan zamoni “got”: “She got a good mark” — U yaxshi baho oldi.",
      words: [
        w("exam", "imtihon", "📝"),
        w("mark", "baho", "💯"),
        w("certificate", "sertifikat", "📜"),
        w("pass", "imtihondan o'tmoq"),
        w("fail", "imtihondan yiqilmoq"),
        w("mistake", "xato"),
      ],
      sentences: [
        s("I passed the exam!", "Men imtihondan o'tdim!", "passed", "pass", "passes"),
        or(s("We have an exam tomorrow.", "Ertaga bizda imtihon bor.", "an", "a", "any"), "Tomorrow we have an exam.", "Bizda ertaga imtihon bor."),
        s("She got the best mark.", "U eng yaxshi bahoni oldi.", "best", "better", "good"),
        s("Don't be afraid of mistakes.", "Xatolardan qo'rqmang.", "of", "from", "at"),
      ],
    },
    {
      title: "Ilgari qanday edi?",
      tip: "Ilgari bo'lib, endi yo'q odatni “used to” bilan aytamiz: “I used to cry” — Men ilgari yig'lardim. “Used to”dan keyin fe'l o'zgarmaydi.",
      words: [
        w("toy", "o'yinchoq", "🧸"),
        w("doll", "qo'g'irchoq", "🎎"),
        w("balloon", "shar", "🎈"),
        w("kindergarten", "bog'cha"),
        w("childhood", "bolalik"),
        w("used to", "ilgari … edi"),
      ],
      sentences: [
        s("I used to play with dolls.", "Men ilgari qo'g'irchoq o'ynardim.", "used", "use", "uses"),
        or(s("She used to be very small.", "U ilgari juda kichkina edi.", "be", "is", "was"), "Ilgari u juda kichkina edi."),
        or(
          s("They used to live in a village.", "Ular ilgari qishloqda yashar edi.", "live", "lived", "lives"),
          "Ilgari ular qishloqda yashar edi.",
          "Ular qishloqda ilgari yashar edi."
        ),
        s("This was my favorite toy.", "Bu mening sevimli o'yinchog'im edi.", "was", "were", "are"),
      ],
    },
    {
      title: "Kim nima dedi?",
      tip: "Birovning gapini yetkazsak, fe'l o'tmishga ko'chadi: “I am tired” — “She said that she was tired” — U charchaganini aytdi. “Me” — meni, menga yoki mendan.",
      words: [
        w("shout", "baqirmoq", "📢"),
        w("ask", "so'ramoq", "❓"),
        w("explain", "tushuntirmoq", "👨‍🏫"),
        w("said", "aytdi"),
        w("loud", "baland ovozli"),
      ],
      sentences: [
        s("He said that he was hungry.", "U qorni ochligini aytdi.", "was", "were", "be"),
        s("Can you explain this page?", "Siz bu sahifani tushuntira olasizmi?", "explain", "explains", "explaining"),
        or(
          s("Don't shout, the baby is sleeping.", "Baqirmang, chaqaloq uxlayapti.", "is", "are", "be"),
          "The baby is sleeping, don't shout.",
          "Chaqaloq uxlayapti, baqirmang."
        ),
        s("She asked me my name.", "U mendan ismimni so'radi.", "me", "I", "he"),
      ],
    },
  ]),

  unit(28, "🏭", "Bu qanday yasalgan?", "Narsalar nimadan va kim tomonidan yasalgani", [
    {
      title: "Nimadan yasalgan?",
      tip: "“Made of” — …dan yasalgan: “made of wood” — yog'ochdan yasalgan. Kim yasagani muhim bo'lmasa, “is” va fe'lning uchinchi shaklini ishlatamiz.",
      words: [
        w("gold", "oltin", "🥇"),
        w("wool", "jun", "🐑"),
        w("diamond", "olmos", "💎"),
        w("wood", "yog'och"),
        w("iron", "temir"),
        w("glass", "shisha"),
      ],
      sentences: [
        s("This table is made of wood.", "Bu stol yog'ochdan yasalgan.", "made", "make", "makes"),
        s("Is this spoon made of gold?", "Bu qoshiq oltindan yasalganmi?", "Is", "Does", "Did"),
        s("The key is made of iron.", "Kalit temirdan yasalgan.", "of", "to", "at"),
        or(
          s("Be careful, it is glass!", "Ehtiyot bo'ling, bu shisha!"),
          "It is glass, be careful!",
          "Bu shisha, ehtiyot bo'ling!"
        ),
      ],
    },
    {
      title: "Yurtimizda yasalgan",
      tip: "“Made in Uzbekistan” — O'zbekistonda ishlab chiqarilgan. Hozirgi zamon: “is made” — yasaladi, o'tgan zamon: “was made” — yasalgan. “Grow” — “grown”, “build” — “built”.",
      words: [
        w("factory", "zavod", "🏭"),
        w("machine", "uskuna", "⚙️"),
        w("clothes", "kiyimlar", "👚"),
        w("cotton", "paxta"),
        w("silk", "ipak"),
        w("last year", "o'tgan yili"),
      ],
      sentences: [
        s("These cars are made in Uzbekistan.", "Bu mashinalar O'zbekistonda yasaladi.", "are", "is", "have"),
        or(s("Cotton is grown in our country.", "Mamlakatimizda paxta yetishtiriladi.", "grown", "grow", "grows"), "Paxta mamlakatimizda yetishtiriladi.", "In our country cotton is grown."),
        s("This dress is made of silk.", "Bu ko'ylak ipakdan tikilgan.", "of", "to", "at"),
        or(
          s("The factory was built last year.", "Zavod o'tgan yili qurilgan.", "built", "build", "builds"),
          "Last year the factory was built.",
          "O'tgan yili zavod qurilgan."
        ),
      ],
    },
    {
      title: "Kim tomonidan?",
      tip: "Ishni kim qilganini “by” — tomonidan bilan aytamiz: “written by Navoi” — Navoiy tomonidan yozilgan. “Write” — “wrote” — “written”.",
      words: [
        w("poem", "she'r", "📜"),
        w("discover", "kashf qilmoq", "🔭"),
        w("invent", "ixtiro qilmoq", "💡"),
        w("poet", "shoir"),
        w("great", "buyuk"),
      ],
      sentences: [
        s("This poem was written by Navoi.", "Bu she'r Navoiy tomonidan yozilgan.", "by", "of", "at"),
        or(s("Who invented the robot?", "Robotni kim ixtiro qilgan?", "invented", "invent", "inventing"), "Kim robotni ixtiro qilgan?"),
        s("Navoi was a great poet.", "Navoiy buyuk shoir bo'lgan.", "was", "were", "did"),
        or(s("When was this island discovered?", "Bu orol qachon kashf qilingan?"), "Qachon bu orol kashf qilingan?"),
      ],
    },
    {
      title: "Ta'mirlaymiz",
      tip: "Buzilgan narsa haqida “It doesn't work” — ishlamayapti deymiz. “Fix” — tuzatmoq: “The bike was fixed” — Velosiped tuzatildi.",
      words: [
        w("hammer", "bolg'a", "🔨"),
        w("tool", "asbob", "🧰"),
        w("fix", "tuzatmoq", "🔧"),
        w("elevator", "lift"),
        w("noise", "shovqin", "🔊"),
      ],
      sentences: [
        s("The elevator doesn't work.", "Lift ishlamayapti.", "doesn't", "don't", "isn't"),
        s("Can you fix my bike?", "Siz velosipedimni tuzata olasizmi?", "fix", "fixes", "fixing"),
        or(
          s("The bike was fixed yesterday.", "Velosiped kecha tuzatildi.", "was", "did", "has"),
          "Yesterday the bike was fixed.",
          "Kecha velosiped tuzatildi."
        ),
        or(s("I need a hammer, not a spoon!", "Menga qoshiq emas, bolg'a kerak!"), "Menga bolg'a kerak, qoshiq emas!"),
      ],
    },
  ]),

  unit(29, "🚀", "Orzular", "Xayol, ehtimol va kelajak haqida gapirish", [
    {
      title: "Agar raketam bo'lganida…",
      tip: "Xayoliy gaplarda “if”dan keyin o'tgan zamon, ikkinchi qismda “would” keladi: “If I had a boat, I would travel” — Agar qayig'im bo'lganida, sayohat qilardim. “Around the world” — dunyo bo'ylab.",
      words: [
        w("space", "kosmos", "🌌"),
        w("rocket", "raketa", "🚀"),
        w("rich", "boy", "💰"),
        w("travel", "sayohat qilmoq"),
        w("poor", "kambag'al"),
      ],
      sentences: [
        or(
          s("If I had a rocket, I would fly to space.", "Agar raketam bo'lganida, men kosmosga uchardim.", "would", "am", "did"),
          "I would fly to space if I had a rocket."
        ),
        s("What would you do?", "Siz nima qilardingiz?", "would", "are", "have"),
        or(
          s("If I were rich, I would help poor people.", "Agar boy bo'lganimda, men kambag'al odamlarga yordam berardim.", "were", "am", "is"),
          "I would help poor people if I were rich."
        ),
        s("I would travel around the world.", "Men dunyo bo'ylab sayohat qilardim.", "travel", "travels", "traveling"),
      ],
    },
    {
      title: "Qani edi…",
      tip: "“I wish …” — qani edi …. Gap hozir haqida bo'lsa ham, undan keyin o'tgan zamon keladi: “I wish I had a castle” — Qani edi qasrim bo'lsa.",
      words: [
        w("castle", "qasr", "🏰"),
        w("wing", "qanot", "🦅"),
        w("dream", "orzu", "💭"),
        w("wish", "istak"),
        w("pool", "basseyn"),
      ],
      sentences: [
        s("I wish I had wings.", "Qani edi qanotlarim bo'lsa.", "had", "have", "has"),
        s("I wish it was summer.", "Qani edi yoz bo'lsa.", "was", "is", "be"),
        or(
          s("If I lived in a castle, I would have a pool.", "Agar qasrda yashaganimda, mening basseynim bo'lardi.", "lived", "live", "lives"),
          "I would have a pool if I lived in a castle."
        ),
        s("What is your biggest dream?", "Sizning eng katta orzuyingiz nima?", "dream", "wing", "castle"),
      ],
    },
    {
      title: "Bo'lishi mumkin",
      tip: "Ishonchimiz komil bo'lmasa, “might” deymiz: “It might rain” — Yomg'ir yog'ishi mumkin. “Might”dan keyin fe'l o'zgarmaydi: “It might be true” — Bu rost bo'lishi mumkin.",
      words: [
        w("ghost", "arvoh", "👻"),
        w("alien", "o'zga sayyoralik", "👽"),
        w("strange", "g'alati"),
        w("might", "mumkin (ehtimol)"),
        w("sure", "amin"),
      ],
      sentences: [
        or(s("It might rain tomorrow.", "Ertaga yomg'ir yog'ishi mumkin.", "might", "is", "does"), "Tomorrow it might rain."),
        s("What is that strange noise?", "Anavi g'alati shovqin nima?", "is", "are", "does"),
        s("Are you sure?", "Siz aminmisiz?", "Are", "Do", "Have"),
        s("It might be a ghost!", "Bu arvoh bo'lishi mumkin!", "be", "is", "was"),
      ],
    },
    {
      title: "Kelajagim",
      tip: "“I hope” — umid qilamanki: “I hope it is true” — Umid qilamanki, bu rost. “Study” — ta'lim olmoq, “he studies” — u o'qiydi.",
      words: [
        w("university", "universitet", "🎓"),
        w("hope", "umid qilmoq", "🤞"),
        w("future", "kelajak", "🔮"),
        w("language", "til"),
        w("abroad", "chet elda"),
        w("become", "bo'lmoq (kasb)"),
      ],
      sentences: [
        s("I hope you will come.", "Umid qilamanki, siz kelasiz.", "will", "are", "have"),
        s("My brother studies abroad.", "Mening akam chet elda o'qiydi.", "studies", "study", "studying"),
        s("I want to learn three languages.", "Men uchta til o'rganmoqchiman.", "learn", "learns", "learning"),
        or(s("What will you become in the future?", "Siz kelajakda kim bo'lasiz?"), "In the future what will you become?"),
      ],
    },
  ]),

  unit(30, "🏆", "Jonli muloqot", "Suhbatni boshlash, davom ettirish va yakunlash", [
    {
      title: "Tanishamiz",
      tip: "Do'stni tanishtiramiz: “Let me introduce my friend” — Do'stimni tanishtirishga ruxsat bering. Javob: “Nice to meet you!” — Tanishganimdan xursandman! “Both” — ikkalasi.",
      words: [
        w("shy", "uyatchan", "🙈"),
        w("polite", "xushmuomala", "🎩"),
        w("conversation", "suhbat", "🗨️"),
        w("introduce", "tanishtirmoq"),
        w("both", "ikkalasi"),
      ],
      sentences: [
        s("Let me introduce my friend.", "Do'stimni tanishtirishga ruxsat bering.", "introduce", "introduces", "introducing"),
        s("Nice to meet you!", "Tanishganimdan xursandman!", "meet", "meets", "meeting"),
        s("We both like football.", "Ikkalamiz ham futbolni yoqtiramiz.", "both", "every", "very"),
        or(s("My sister is shy but polite.", "Singlim uyatchan, lekin xushmuomala."), "My sister is polite but shy.", "Singlim xushmuomala, lekin uyatchan."),
      ],
    },
    {
      title: "Tushunmadim",
      tip: "Tushunmasangiz, uyalmang! “Could you repeat, please?” — Takrorlay olasizmi? “What does it mean?” — Bu nimani anglatadi? “Slow” — sekin, “slowly” — sekin-asta.",
      words: [
        w("repeat", "takrorlamoq", "🔁"),
        w("slowly", "sekin-asta", "🐌"),
        w("spell", "harflab aytmoq", "🔤"),
        w("understand", "tushunmoq"),
        w("mean", "anglatmoq"),
        w("word", "so'z"),
      ],
      sentences: [
        s("I don't understand this word.", "Men bu so'zni tushunmayapman.", "understand", "understands", "understanding"),
        s("What does it mean?", "Bu nimani anglatadi?", "mean", "means", "meaning"),
        or(
          s("Could you repeat slowly, please?", "Sekinroq takrorlay olasizmi, iltimos?", "slowly", "slow", "slowest"),
          "Could you please repeat slowly?",
          "Iltimos, sekinroq takrorlay olasizmi?"
        ),
        s("How do you spell your name?", "Ismingiz qanday yoziladi?", "spell", "spells", "spelling"),
      ],
    },
    {
      title: "Telefonda gaplashamiz",
      tip: "Telefonda o'zimizni “This is Ali” deb tanishtiramiz, “I am Ali” emas. “Can I speak to …?” — … bilan gaplashsam bo'ladimi? “Hold on” — kutib turing.",
      words: [
        w("number", "raqam", "🔢"),
        w("speak", "gapirmoq", "🗣️"),
        w("wrong", "noto'g'ri", "❌"),
        w("later", "keyinroq"),
        w("hold on", "kutib turmoq"),
      ],
      sentences: [
        s("Can I speak to Laylo?", "Laylo bilan gaplashsam bo'ladimi?", "speak", "speaks", "speaking"),
        or(
          s("Sorry, wrong number.", "Kechirasiz, noto'g'ri raqam."),
          "Wrong number, sorry.",
          "Noto'g'ri raqam, kechirasiz."
        ),
        or(s("I will call you later.", "Men sizga keyinroq qo'ng'iroq qilaman.", "call", "calls", "calling"), "Men keyinroq sizga qo'ng'iroq qilaman.", "Later I will call you."),
        or(s("Hold on, please.", "Kutib turing, iltimos."), "Please hold on.", "Iltimos, kutib turing."),
      ],
    },
    {
      title: "Marraga yetdik!",
      tip: "Siz butun kursni bosib o'tdingiz! “Congratulations!” — Tabriklayman! “Finish” — tugatmoq. “Well” — yaxshi: “You speak English well” — Siz inglizcha yaxshi gapirasiz.",
      words: [
        w("goal", "maqsad", "🎯"),
        w("success", "muvaffaqiyat", "🌟"),
        w("continue", "davom etmoq", "▶️"),
        w("course", "kurs"),
        w("congratulations", "tabriklayman"),
      ],
      sentences: [
        s("Congratulations on your success!", "Muvaffaqiyatingiz bilan tabriklayman!", "on", "at", "by"),
        s("I have finished the course!", "Men kursni tugatdim!", "finished", "finish", "finishes"),
        or(
          s("My goal is to speak English well.", "Mening maqsadim ingliz tilida yaxshi gapirish.", "speak", "speaks", "spoke"),
          "To speak English well is my goal.",
          "Ingliz tilida yaxshi gapirish mening maqsadim."
        ),
        or(
          s("We will continue learning every day.", "Biz har kuni o'rganishda davom etamiz.", "learning", "learns", "learned"),
          "Every day we will continue learning.",
          "Biz o'rganishda har kuni davom etamiz."
        ),
      ],
    },
  ]),
];
