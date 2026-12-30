# 🎓 Qooduq — Onlayn Ingliz Tili Maktabi

**Qooduq** — O'zbekiston bolalari va o'smirlari uchun maxsus yaratilgan interaktiv onlayn ta'lim platformasi.

---

## 🏠 Bosh sahifa

`/` Telegram Mini App nima ekanini tushuntiradi va botni ochadi (`src/app/page.tsx`, ko'rinishi `src/app/home.module.css` da).

- O'quvchilar soni bazadan olinadi (`/api/stats`, soatiga bir marta qayta sanaladi, adminlar va o'qituvchilar kirmaydi). Bazaga ulanib bo'lmasa, son ko'rinmaydi.
- Missiyalar, mashqlar soni, Premium narxi va boshqa sonlar ilova kodidan olinadi (`src/lib/site.ts`): dars qo'shilsa yoki narx o'zgarsa, keyingi deployda o'zi yangilanadi. `/courses`, `/pricing` va `/about` ham shulardan foydalanadi.
- `public/site` dagi rasmlar ilovaning haqiqiy ekranlari (ismlar va natijalar namuna). `share.jpg` havola yuborilganda chiqadi.

---

## 🌟 Asosiy Imkoniyatlar

### 1. 📺 YouTube Video Bazasi (`@MilliySfera`)
- Barcha video darslar [YouTube: @MilliySfera](https://www.youtube.com/@MilliySfera) kanali bilan avtomatik integratsiyalashgan.
- Kanalga yangi video dars joylanganda:
  - **Video sarlavhasi (Title)** — Darsning mavzusi bo'ladi.
  - **Video tavsifi (Description)** — Dars matni va uyga vazifa bo'lib tushadi.
  - **HD 1080p YouTube Player** — Hech qanday hajm cheklovisiz (no size limits), toza va tezkor pleyer orqali ko'rsatiladi.
  - Admin panelda **"YouTube Darslarni Yangilash"** tugmasi orqali darslarni 1 soniyada sinxronlash mumkin.

### 2. 🔐 Foydalanuvchilar va Admin Tizimi
- **Admin Paneli** (`/admin`):
  - O'quvchilarga **Login va Parol** yaratish (avtomatik parol generatori bilan).
  - O'quvchiga Telegram orqali yuborish uchun tayyor shablonli **bir bosishda nusxa olish (Copy Credentials)**.
  - O'quvchilarni bloklash / faollashtirish, tahrirlash va o'chirish.
  - **"Boshqarish"** tugmasi: o'quvchining statistikasi, Premium sovg'a qilish yoki o'chirish, username'larini olib tashlash, yangi admin yoki o'qituvchi tayinlash.
  - **"Xabar yuborish"** bo'limi: hamma o'quvchiga botdan xabar, kim botni bloklagani va yuborilgan xabarlar natijasi.
  - **"Hikoya topshirig'i"** bo'limi: topshiriq kimga ko'rinishi va oxirgi hikoyalar.
  - **"Video darslar"** bo'limi: Premium o'quvchilar kanali havolasi va kanalni botga ulash.
  - **"Username'lar"** bo'limi: hech kim ololmaydigan qilib saqlangan username'lar.
  - Xuddi shu imkoniyatlar Mini App ichida ham bor: **Profil** → **Boshqaruv** (faqat adminlarga ko'rinadi).
- **Login sahifasi** (`/login`):
  - Toza va xavfsiz (hech qanday ochiq admin parollari ko'rsatilmaydi).

### 3. 🎯 O'quvchi Xonasi (`/dashboard`)
- Har bir o'quvchi o'ziga berilgan login/parol bilan kiradi.
- Progress monitoring (necha dars yakunlanganligi).
- **"Darsni yakunladim"** tugmasi bilan darslarni belgilab borish.
- Keyingi va oldingi darslarga tezkor o'tish.

### 4. ✈️ Bepul Ta'lim — Rasmiy Telegram Kanal
- Bepul o'rganuvchilar uchun rasmiy kanal: [https://t.me/qooduq](https://t.me/qooduq) (`@qooduq`).

---

## 🚀 Ishga Tushirish (Local Run)

```bash
# Paketlarni o'rnatish
npm install

# Lokal sozlamalar: AUTH_SECRET, ADMIN_PASSWORD va TELEGRAM_BOT_TOKEN ni to'ldiring
cp .dev.vars.example .dev.vars

# Lokal D1 bazani yaratish
npx wrangler d1 migrations apply qooduq-db --local

# Ishga tushirish
npm run dev
```

Brauzeringizda oching: [http://localhost:3000](http://localhost:3000)

---

## ☁️ Cloudflare orqali Joylash (Deployment)

### 1-usul: Cloudflare Pages (GitHub orqali)
1. Loyihangizni GitHub-ga yuklang:
   ```bash
   git add .
   git commit -m "Qooduq with YouTube integration"
   git push origin main
   ```
2. **Cloudflare Dashboard** -> **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git** bo'limiga kiring.
3. Loyihangizni tanlang va quyidagi sozlamalarni kiriting:
   - **Framework preset:** `Next.js`
   - **Build command:** `npx @cloudflare/next-on-pages` (yoki `npm run build`)
   - **Build output directory:** `.vercel/output/static` (yoki `.next`)
4. **Custom Domains** bo'limiga kirib **`qooduq.beckzodiy.com`** domenini ulang.

---

### 2-usul: Cloudflare Tunnel (Eng tez va qulay usul)
Serveringizda yoki kompyuteringizda:
```bash
# 1. Cloudflared o'rnatish
sudo pacman -S cloudflared

# 2. Login qilish
cloudflared tunnel login

# 3. Tunnel yaratish
cloudflared tunnel create qooduq

# 4. Domen bilan bog'lash
cloudflared tunnel route dns qooduq qooduq.beckzodiy.com

# 5. Ishga tushirish (Local port 3000 ni tunnelga yo'naltirish)
cloudflared tunnel run --url http://localhost:3000 qooduq
```

---

## 🔑 Production sozlamalari

D1 bepul tarifda kuniga 5 million qator o'qiydi, keyin 00:00 UTC gacha (Toshkentda 05:00) ilova ishlamaydi. Shuning uchun reyting `xp_events` ni har safar qo'shib chiqmaydi, tayyor yig'indilarni `xp_sums` dan oladi: ularni bazadagi triggerlar yangilab turadi (`migrations/0024_xp_sums.sql`). Boshqa o'quvchilarning yig'indisi 3 daqiqagacha `meta` jadvalida ham saqlanadi, o'quvchining o'z XP'si esa har doim eng yangisi (`src/lib/rating.ts`).

2026-yil 27-dekabrda shu limit tugagan edi. Undan oldin dars qilganlarga 28–31-dekabr kunlari ilovada bir marta uzr so'raladi (`src/lib/apology.ts`, keyin o'chirib tashlasa bo'ladi).

Limitning 80 foizi (o'qilgan yoki yozilgan qatorlar) sarflansa, bot adminlarga bir kunda bir marta yozadi (`src/lib/limitStore.ts`). Buni har 10 daqiqada eslatmalar taymeri tekshirtiradi. Sonlar Cloudflare statistikasidan olinadi, buning uchun faqat **Account Analytics: Read** ruxsati bor API token kerak:

```bash
npx wrangler pages secret put CLOUDFLARE_STATS_TOKEN --project-name qooduq
```

Token bo'lmasa, ogohlantirish ham bo'lmaydi. Workers Paid tarifiga o'tilsa, bu limit yo'qoladi: tokenni o'chirib tashlang.

Ma'lumotlar Cloudflare D1 bazasida (`qooduq-db`), maxfiy qiymatlar Cloudflare Pages secretlarida saqlanadi. `migrations` papkasida yangi fayl paydo bo'lsa, deploydan **oldin** birinchi buyruqni yana ishga tushiring. Birinchi deploydan oldin bir marta:

```bash
npx wrangler d1 migrations apply qooduq-db --remote

openssl rand -hex 32 | npx wrangler pages secret put AUTH_SECRET --project-name qooduq
npx wrangler pages secret put ADMIN_PASSWORD --project-name qooduq
npx wrangler pages secret put TELEGRAM_BOT_TOKEN --project-name qooduq
npx wrangler pages secret put IELTS_BOT_TOKEN --project-name qooduq   # IELTS ilovasining boti, bo'lmasa ham sayt ishlaydi
```

Admin logini `admin`, paroli — `ADMIN_PASSWORD`. Secret o'zgartirilgach, saytni qayta deploy qiling. `AUTH_SECRET` almashsa, hamma qaytadan kiradi.

---

## 🤖 Telegram Mini App (`/tg`) va Telegram orqali kirish

Mini App sayt bilan birga deploy bo'ladi. Uni ochgan har bir kishi avtomatik kiradi: birinchi safar unga o'quvchi hisobi yaratiladi. Saytdagi "Telegram orqali kirish" tugmasi ham shu hisobni ochadi.

[@BotFather](https://t.me/BotFather) da:

1. `/newbot` orqali bot yarating, tokenini `TELEGRAM_BOT_TOKEN` ga yozing.
2. **Bot Settings** → **Menu Button** → `https://qooduq.beckzodiy.com/tg`
3. **Bot Settings** → **Configure Mini App** → **Enable Mini App** → xuddi shu URL.
4. BotFather mini ilovasida botni tanlang → **Login Widget** → Allowed URLs: `https://qooduq.beckzodiy.com` va `https://qooduq.beckzodiy.com/login`. Imzo algoritmi `RS256` (standart) bo'lib qolsin.

Havolalar:
- Ilovani ochish: `https://t.me/<bot>?startapp`
- Aniq darsni ochish: `https://t.me/<bot>?startapp=yt-<YouTube video ID>`
- O'quvchi profili (profildagi QR kod): `https://t.me/<bot>?start=u_<ochiq ID>`
- O'quvchining taklifi: `https://t.me/<bot>?start=i_<ochiq ID>`
- Duelga taklif: `https://t.me/<bot>?start=d_<duel ID>`

Oxirgi uchtasi avval bot bilan chatni ochadi. "Start" bosilgach, bot kim yuborganini aytadi va ilovani, profilni yoki duelni ochadigan tugma beradi, shuning uchun keyin unga yoza oladi. Ilovani to'g'ridan-to'g'ri ochadigan eski havolalar (`startapp=u_...`, `startapp=i_...`) ham ishlayveradi.

### Ingliz tili kursi

- Kursda 5 ta daraja bor: A1, A2 va B1 da 20 tadan, B2 va C1 da 15 tadan bo'lim. Har bir bo'limda sinov bilan birga 5 ta missiya bor: jami 450 ta.
- Darslar `src/lib/course` papkasida, har bir daraja alohida faylda: so'zlar, gaplar va Bo'taning tushuntirishlari. Mashqlar ulardan avtomatik tuziladi (`src/lib/exercises.ts`).
- Yangi darsni bo'lim oxiriga qo'shing. Yangi bo'lim kursning istalgan joyida turishi mumkin, unga keyingi bo'sh raqamni bering. Bor bo'limlarning raqamini hech qachon o'zgartirmang: o'quvchining natijasi ham, xaritadagi rasm ham shu raqam bilan topiladi.
- Xaritada O'zbekistonning har bir hududida 4 tadan, chet mamlakatlarda (B2 va C1) 3 tadan bo'lim turadi. Yangi bo'limlarga rasm qanday chizilishi `docs/design/map.md` faylida.
- Har bir so'z va gapning ovozi `public/course` papkasida. Yetishmayotganlarini `uv run scripts/record-course.py` buyrug'i bepul yozib beradi (`uv`, Node.js 23.6+ va `ffmpeg` kerak). Matnni o'zgartirsangiz, avval uning eski yozuvini o'chiring.

### Ingliz tili darajasi

Ilova har bir o'quvchidan bir marta ingliz tilini qanchalik bilishini so'raydi (`src/components/tg/intro/LevelQuestion.tsx`).

- Yangi o'quvchi tanlagan darajasining birinchi missiyasidan boshlaydi. Undan oldingi darslar ham ochiq turadi.
- Kursni boshlab qo'ygan o'quvchi boshqa darajani tanlasa, hozirgi joyidan yoki yangi darajadan davom etishni o'zi hal qiladi. Bajarilgan missiyalar, XP va seriya har doim joyida qoladi.
- Javob `users.englishLevel` ustunida (0 — A1, 1 — A2, 2 — B1, 3 — B2, 4 — C1). Yangi darajadan boshlash kerak bo'lsa, u `users.startLevel` da turadi va o'sha yerdagi birinchi missiya tugagach o'chadi. Kursda javobidan yuqoriroq darajaga yetgan o'quvchiga ilova o'sha yangi darajani ko'rsatadi.
- Navbatdagi missiya va qaysi darslar ochiqligi bitta joyda, `src/lib/coursePlace.ts` faylida hisoblanadi: server ham, ilova ham undan foydalanadi. Oldinroqqa yangi bo'lim qo'shilsa, o'quvchi orqaga qaytarilmaydi: u xaritada "Yangi" belgisi bilan ochiq turadi.
- Bosh sahifa va xarita faqat o'quvchining o'z darajasini ko'rsatadi, shuning uchun darajalar orasida almashtirgich yo'q. Xaritadagi tugmada daraja va hudud yozilgan, u shu darajaning hududlari ro'yxatini ochadi. Undan pastda oldingi barcha darajalarning hududlari ham turadi: ularning darslarini istalgan payt takrorlash mumkin. Yuqoriroq daraja esa faqat unda bajarilgan missiya bo'lsa ko'rinadi.
- Javobni keyin profildagi "Ingliz tili darajam" qatorida yoki shu ro'yxatning oxiridagi "Darajani o'zgartirish" tugmasida o'zgartirsa bo'ladi.

### Reading, Listening, Writing, Speaking va mashq testlari

- Har bir bo'limda 40 tadan mashq bor, to'rt darajada: oson, o'rtacha, qiyin va juda qiyin (B2 va C1 uchun). Matnlar `src/lib/skills` papkasida, har bir bo'lim alohida faylda. Yangi mashqni ro'yxat oxiriga qo'shing (natija uning tartib raqami bilan saqlanadi) va `index.ts` faylidagi sonini oshiring. Listening'dagi yangi suhbat Film Dictation'da ham yangi sahna bo'ladi. Speaking gaplari darslardan olinsa, ularning ovozi tayyor turadi.
- Reading matnidagi so'z bosilganda chiqadigan tarjimalar `dictionary.ts` faylida.
- Ovozlar `public/skills` papkasida. Ularni ham `record-course.py` yozadi, har bir qism qaysi soniyada boshlanishini esa `times.json` fayliga qo'yadi.
- Mashqlar boshidan ochiq. Mock Exam sahifasining pastidagi "Mashq testlari" ichida qisqa umumiy sinov bor: 15 daqiqa davom etadi, undan o'tish uchun 70% kerak (`EXAM_PASS`).
- O'sha yerda 2 ta IELTS Reading testi ham bor: 3 ta matn, 40 ta savol, 60 daqiqa va taxminiy ball. Matn va savollarni o'zimiz yozganmiz (`src/lib/skills/ielts`), kitoblardan hech narsa ko'chirilmagan. Yangi test uchun `test3.ts` yarating, uni `ielts/index.ts` va `skills/index.ts` (`IELTS_TESTS`) ro'yxatlarining oxiriga qo'shing, so'zlarining tarjimasini esa `ielts/words.ts` ga yozing.
- Yozma matnda faqat uzunlik, bosh harflar va tinish belgilari tekshiriladi (`check.ts`), talaffuzga baho qo'yilmaydi. O'quvchining matni ham, ovozi ham telefondan chiqmaydi (IELTS mock imtihonidan tashqari).

### IELTS mock imtihoni

"Mashqlar" bo'limidagi **Mock Exam** kartasi. Haqiqiy IELTS Academic tartibida: Listening (audio va 2 daqiqa tekshirish) → Reading 60 daqiqa → Writing 60 daqiqa, tanaffussiz, keyin shu kuni yoki 7 kun ichida Speaking. Qoidalar va vaqtlar `src/lib/mock.ts` da, server tomoni `src/lib/mockStore.ts` da, ekranlar `src/components/tg/mock` da.

- **Kirish:** kamida 2 ta do'st taklif qilgan (`MOCK_FRIENDS`) yoki Premium o'quvchi. XP berilmaydi. Topshirilgan test qayta chiqmaydi.
- **Vaqt:** hammasi serverdagi `startedAt` dan hisoblanadi, shuning uchun chiqib-kirib vaqt yutib bo'lmaydi va audio faqat bir marta eshitiladi. Sahifa har 20 soniyada javoblarni yuboradi. Internet uzilsa, javoblar telefonda saqlanadi va 15 daqiqagacha kechikib kelishi mumkin.
- **Chiqib ketish:** imtihonni yopgan, "Baribir chiqaman" ni bosgan yoki jami 60 soniyadan ko'p boshqa ilovada bo'lgan o'quvchining imtihoni bekor bo'ladi va u keyingi imtihondan 7 kunga, keyingi safarlar 30 kunga bloklanadi (`BAN_DAYS`). Ilovaning qolgan qismi ochiq qoladi. Admin o'quvchi sahifasidagi **Kechirish** tugmasi bilan blokni olib tashlaydi.
- **Tekshirish:** Listening va Reading'ni server tekshiradi, ball rasmiy jadvalga yaqin (`src/lib/bands.ts`). Writing va Speaking'ni sun'iy intellekt to'rt mezon bo'yicha tekshiradi va izoh yozadi. Writing'da Task 2 ikki barobar og'irroq, umumiy ball yaqin yarim ballga yaxlitlanadi. Natija chiqqanda o'quvchiga bot yozadi.
- **Sun'iy intellekt** (`src/lib/examiner.ts`) Cloudflare Workers AI'da ishlaydi (`wrangler.toml` dagi `[ai]`), alohida kalit kerak emas. Har bir matnni Gemma 4 besh marta o'qiydi va o'rtachasi olinadi. Speaking'ni avval Whisper yozib chiqadi, talaffuzni esa clef-omni ovozning o'zidan baholaydi. Nomzodning ismi yuborilmaydi. Bu taxminiy ball, aniqligi `docs/design/testing.md` da.
- Cloudflare kuniga 10 000 "neuron"ni bepul beradi, bu taxminan 10 ta imtihonga yetadi. Tugasa yoki xato bo'lsa, taymer bir soatdan keyin yana urinadi. 30 marta uddalay olmasa, ishni o'qituvchi yoki admin tekshiradi: Profil → **IELTS tekshirish**, bot ularga yozadi. U nomzodning faqat raqamini ko'radi.
- O'qituvchi va adminlar imtihonni sinab ko'rishi mumkin: ular bloklanmaydi va bo'limlarni "Skip" bilan o'tkazib yuboradi.
- Speaking yozuvlari `mock_voices` jadvalida, natijadan 30 kun o'tgach o'chadi. Ularni sun'iy intellekt eshitadi. Tekshiruvchi esa faqat ish o'ziga o'tsa va tekshirib bo'lguncha eshita oladi.

**Yangi test qo'shish.** Bu repozitoriy hammaga ochiq, shuning uchun savol va javoblar unda yo'q: ular git e'tibor bermaydigan `mock-tests/<raqam>` papkasida va bazada, audio esa `public/mock` da shifrlangan holda turadi. Papkadagi `test.py` ni yozing (namuna: `mock-tests/1`), litsenziyali audio bo'lsa, qismga `"file"` qilib qo'ying, keyin:

```bash
uv run scripts/mock.py 2                                                    # yozib oladi, shifrlaydi, SQL yaratadi
npx wrangler d1 execute qooduq-db --remote --file mock-tests/2/live.sql     # bazaga qo'yadi
```

So'ng `public/mock` dagi yangi fayllarni commit qiling. `mock-tests` papkasining zaxira nusxasini saqlang: unda kalit ham bor.

### XP, kunlik maqsad va seriya

- Nima uchun ko'pi bilan qancha XP berilishi `src/lib/xp.ts` faylida. Aniqlik necha foiz bo'lsa, shu XP'ning shuncha foizi beriladi (`getXp`): 95% aniqlik bilan 75 XP'lik missiya 71 XP beradi. Yangi missiya 75 XP, video 50 XP, Reading mashqi 50 XP, Listening, Writing va Speaking mashqlari 30 XP, Film Dictation sahnasi 30 XP, Flashcards to'plami 20 XP (kuniga 3 tagacha, `DECKS_PER_DAY`, chunki so'zni bilishini o'quvchining o'zi aytadi), sinovdan o'tish 100 XP, xatolar ustida ishlash 20 XP (kuniga 3 martagacha), tugatilgan darsni takrorlash 10 XP (har bir dars uchun kuniga bir marta), hikoya joylash 120 XP (kuniga bir marta), ochiq kanal a'zosi bo'lish 75 XP (kuniga bir marta).
- Kunlik maqsadni (50, 100, 150 yoki 250 XP) o'quvchi profilda tanlaydi. Kunlik bonus reytingga qo'shiladi, maqsadga esa qo'shilmaydi.
- Kunlik bonus seriya bilan o'sadi (`getBonusXp`, `src/lib/premium.ts`): birinchi kuni 100.5 XP, keyin har kuni +0.5 XP. Premium o'quvchida ikki barobar: 201 XP dan boshlanib, har kuni +1 XP. Seriya uzilsa, boshidan boshlanadi. Qalqon saqlab qolgan kun seriyani uzmaydi, lekin kun bo'lib qo'shilmaydi.
- Seriya — ketma-ket o'rganilgan kunlar. Kun hisobga o'tishi uchun bitta tugatilgan mashg'ulot yoki olingan kunlik bonus kifoya. Kun Toshkent vaqti bilan almashadi.
- "Muz qalqon" (`src/lib/streak.ts`, `src/lib/shieldStore.ts`) sotilmaydi. Uni taklif qilingan birinchi do'st, taklif bilan kelgan o'quvchining o'z birinchi darsi va yutilgan duel beradi, soni cheklanmagan. O'quvchi bir kun kelmasa, qalqon o'zi ishlaydi va seriya uzilmaydi. O'tib ketgan kunni keyin olingan qalqon bilan yopib bo'lmaydi.
- Xato javob berilgan so'z va gaplar `mistakes` jadvalida yig'iladi va "Xatolar ustida ishlash" mashqida qayta so'raladi. To'g'ri javobdan keyin ro'yxatdan chiqadi.
- Mukofotlar va ularning shartlari `src/lib/rewards.ts` faylida.
- Reytingda (`src/lib/rating.ts`) hamma o'quvchi ko'rinadi, XP'si yo'qlar ham. XP teng bo'lsa, oldinroq qo'shilgan o'quvchi yuqoriroq turadi. Sahifa 100 tadan yuklaydi. O'quvchining o'z o'rni pastda doim ko'rinib turadi. Strelka kechagi o'ringa nisbatan o'zgarishni bildiradi.
- Telefon tebranishi butun ilovada bitta funksiya orqali ishlaydi: `src/lib/haptics.ts` faylidagi `vibrate`. Faqat muhim narsalar bitta turtki bilan seziladi, qolgani jim. To'liq ro'yxat: `docs/design/haptics.md`.

### Bo'ta

Ilovaning qahramoni — Bo'ta, do'ppi kiygan tuya bolasi. U gapirmaydi, faqat harakat qiladi va tovush chiqaradi.

- Ilovada har joyda bitta komponent: `<Bota move="hello" />` (`src/components/tg/bota`). Harakatlar va ularning vaqti `moves.ts` faylida, fayllari `public/bota` papkasida.
- Har bir harakat to'rtta faylda turadi: hamma kadrlari yozilgan varaq (`.avif`), kuchsiz telefon va sekin internet uchun shu varaqning kichigi (`-small.avif`), animatsiya kamaytirilgan telefonlar uchun bitta rasm (`.webp`) va tovush (`.mp3`).
- Uni `scripts/bota` papkasidagi kod chizadi: tanasi `bota.js`, harakatlari `moves.js`, buyumlari `props.js` faylida. O'zgartirgach, qayta chizing (Node.js, Google Chrome, `ffmpeg` va `avifenc` kerak, harakat nomini yozmasangiz, hammasi chiziladi):

  ```bash
  node scripts/bota/app.mjs hello                                                  # ilova uchun rasmlar
  python3 scripts/bota/sounds.py public/bota hello && node scripts/bota/table.mjs  # tovushi
  node scripts/bota/render.mjs <papka> hello                                       # Telegram stikeri
  ```

### Eslatmalar

Dars qilmagan o'quvchiga Bo'ta kechqurun soat 19:00 da (Toshkent) botdan yozadi: [to'plamdagi](https://t.me/addstickers/botaligim_qudooq) bitta stiker va bir-ikki gap.

- Kuniga ko'pi bilan bitta eslatma. O'quvchi 1, 2, 4, 7 va 14 kun kelmasa yoziladi, keyin Bo'ta jim bo'ladi. O'quvchi yana dars qilsa, hisob boshidan boshlanadi. Hali birorta dars qilmaganlarga kelganidan 1, 4 va 14 kun keyin yoziladi.
- Ilovani ochib, birinchi darsni qilmay chiqib ketgan yangi o'quvchiga Bo'ta bir soatdan keyin bir marta yozadi (soat 8:00 dan 21:00 gacha, kech kelganlarga ertalab). O'sha kuni unga boshqa eslatma bormaydi.
- Ilovani botni ishga tushirmay ochgan o'quvchiga (sinov havolasi yoki do'stining eski havolasi bilan) bot yoza olmaydi. Buning uchun Telegram oynasi ruxsat so'raydi: yangi o'quvchidan "Birinchi darsni boshlash" bosilganda, qolganlardan kunning birinchi mashg'ulotidan keyin. Bitta telefonda faqat bir marta so'raladi (`askOnceForMessages`, `src/lib/telegramWebApp.ts`).
- Matnlar `src/lib/reminderTexts.ts`, kimga qachon yozilishi `src/lib/reminders.ts` faylida.
- O'quvchi eslatmalarni botga `/stop` deb yozib yoki **Profil** → **Eslatmalar** sahifasida o'chiradi, `/start` ularni yana yoqadi (do'stining havolasi orqali bosilgan "Start" yoqmaydi). Adminlar shu sahifada o'zlariga namuna yubora oladi.
- Bot stikerlarni emojisidan, u mos kelmasa, to'plamdagi o'rnidan topadi (`src/lib/botApi.ts`). To'plam topilmasa, xabar stikersiz ketadi.
- Cloudflare Pages belgilangan vaqtda o'zi ishga tusha olmaydi, shuning uchun saytni kichik taymer chaqiradi: `workers/reminders`. U kechqurun eslatmalarni boshlaydi, har 10 daqiqada esa yangi kelganlarga yozdiradi, hikoyalarni va Premium kanalni tekshirtiradi, tugagan duellarni yakunlatadi, Premium tugashini eslattiradi va chala qolgan xabarlarni davom ettiradi. Uni alohida joylash kerak, o'zgartirilsa — yana:

  ```bash
  npx wrangler deploy --config workers/reminders/wrangler.toml
  ```

### Kunlik so'z

Bot har kuni ertalab soat 8:00 dan keyin (Toshkent) bitta inglizcha so'z va to'rtta o'zbekcha ma'no yuboradi. Bu Telegram vidjeti: xabarning ichida chiziladigan karta, o'quvchi javobni o'sha yerda bosadi:

- Javob bosilgan zahoti karta to'g'ri ma'nosini va misol gapni ko'rsatadi. To'g'ri javobga Bo'ta stiker bilan xursand bo'ladi. Birinchi bosilgani hisoblanadi.
- **So'z seriyasi:** ketma-ket nechta so'zga javob berilgani. Xato javob ham seriyani saqlaydi, javobsiz qolgan so'z uzadi. Keyingi so'z kelguncha javob berish mumkin. Bu ilovadagi kunlik seriyadan alohida, XP bermaydi va reytingga kirmaydi.
- **Qaysi so'z:** o'quvchi kursning qaysi darajasida bo'lsa, o'sha darajadan. Bir darajadagilarga bir kunda bitta so'z keladi. So'zlar va misollar kursdan olinadi, har darajada 200 tadan ko'p.
- **Kimga boradi:** hammaga, faqat `/stop` yozganlarga, botni bloklaganlarga va o'sha kuni kelganlarga bormaydi. Oxirgi 3 ta so'zga javob bermaganlarga so'z ovozsiz keladi.
- Qaysi so'z va matnlar `src/lib/wordQuiz.ts`, yuborish va javoblar `src/lib/wordQuizStore.ts` faylida, holat `word_quiz` jadvalida. Uni eslatmalar taymeri boshlaydi, taymerni qayta joylash shart emas. Adminlar **Eslatmalar** sahifasida o'zlariga namuna yubora oladi.

### Wordle o'yini

O'quvchi botga `/wordle` deb yozsa, chatga o'yin vidjeti keladi: 5 harfli inglizcha so'zni 6 ta urinishda topish kerak. Klaviatura va katakchalar xabarning o'zida. Har bir so'zdan keyin harflar bo'yaladi: yashil o'z joyida, sariq so'zda bor, lekin boshqa joyda, kulrang yo'q. So'zni botga yozib o'ynasa ham bo'ladi, vidjet buni ham ko'rsatadi.

- Kuniga bitta so'z, hammaga bir xil. So'zlar kursning A1, A2 va B1 darajalaridan olinadi (179 ta), oxirida ma'nosi va misol gap chiqadi.
- Inglizcha bo'lmagan, uzunligi boshqa yoki takror yozilgan so'z urinishga hisoblanmaydi. Inglizcha so'zlar ro'yxati `src/lib/wordleWords.ts` faylida (`word-list` paketidan, MIT).
- Tugagach, natijani harflarsiz do'stlarga yuborish mumkin. Havola o'quvchining taklif havolasi, shuning uchun u orqali kelgan do'st taklif qilingan hisoblanadi.
- XP bermaydi. Qoidalar va matnlar `src/lib/wordle.ts`, o'yinlar `src/lib/wordleStore.ts` faylida, `wordle` jadvalida.
- Buyruqlar ro'yxatida ko'rinishi uchun uni @BotFather'da `/setcommands` orqali qo'shish kerak.

### Vidjetlar

Kunlik so'z va o'yin [Telegram vidjetlari](https://core.telegram.org/bots/widgets) (Bot API 10.4): xabar ichida ishlaydigan kichik HTML sahifa. Internetga chiqa olmaydi, faqat botdan so'raydi (`widget_query`).

- HTML: `src/lib/wordQuizWidget.ts` va `src/lib/wordleWidget.ts`. Siqilganda 4096 baytdan oshsa, Telegram qabul qilmaydi. Hajmini `python3 scripts/widget-size.py` ko'rsatadi.
- Yuborish va o'zgartirish `src/lib/widgets.ts`, vidjet savollariga javob `src/lib/widgetQueries.ts` faylida.
- **Eski Telegram ilovalari** vidjetni ko'rsatmaydi, faqat ostidagi matnni. Shuning uchun birinchi xabarlarda "Savol ko'rinmayaptimi?" tugmasi bor. Uni bosganga 30 kun oddiy xabar boradi (`widget_views` jadvali), keyin vidjet yana sinab ko'riladi. Telegram vidjetni qabul qilmasa ham, hammaga oddiy xabar boradi.
- Vidjetni boshqalarga uzatib bo'lmaydi, Telegram hozircha ruxsat bermaydi. O'yin natijasi alohida tugma bilan ulashiladi.

### Hammaga xabar yuborish

Admin **Xabar yuborish** sahifasidan (`/admin` yoki Mini App → **Profil** → **Boshqaruv**) barcha o'quvchilarga botdan yozadi: tugmasiz, havolali tugma bilan yoki ilovani ochadigan tugma bilan. Avval xabarni o'ziga yuborib ko'rishi mumkin.

- Sahifada nechta o'quvchi xabar olishi, nechtasi botni bloklagani va nechtasining chati yo'qligi ko'rinadi. Har bir yuborilgan xabarning natijasi ham saqlanadi (`broadcasts`, `broadcast_receivers`).
- Botni bloklaganlar `unreachable` jadvalida turadi va ularga boshqa yozilmaydi, eslatmalar ham. Bot buni Telegram xabaridan, yuborish paytida yoki "Kim bloklaganini tekshirish" tugmasidan biladi. O'quvchi botni qayta ochsa, ro'yxatdan o'zi chiqadi.
- `/stop` yozganlarga ham yuborilmaydi. Soat 21:00 dan 8:00 gacha xabar ovozsiz boradi.
- Xabar 30 kishidan bo'lib ketadi (`src/lib/broadcastStore.ts`) va hech kimga ikki marta bormaydi. Sahifa yopilsa, qolganlariga taymer yuboradi.

### Top 3 ning fikrlari

Reytingda birinchi uchta o'rinda turganlar rasmi ustiga 60 belgigacha fikr yozadi, uni hamma o'quvchilar ko'radi (`src/lib/ratingNoteStore.ts`, `src/components/tg/rating`).

- Haftalik, oylik va umumiy reytingning fikrlari alohida. Top 3 dan chiqqan o'quvchining fikri o'chadi, yangi hafta yoki oy boshlanganda ham.
- Fikrda bitta ochiq Telegram kanalni `@nomi` bilan yozish mumkin, uni hamma bosib ocha oladi. Bot shunday kanal borligini Telegramdan so'raydi. Boshqa havolalar, telefon va karta raqamlari qabul qilinmaydi.
- Fikrni (kanal bo'lsa, uning nomi va tavsifini ham) avval sun'iy intellekt tekshiradi: haqorat, 18+, qimor, tez pul, siyosat va hokazo o'tmaydi. U xato qilishi mumkin. Shuning uchun fikrda kanal bo'lsa yoki AI tekshira olmasa, bot adminlarga yozadi.
- Admin istalgan fikrni bosib o'chira oladi. O'shanda muallif 7 kun yangi fikr yoza olmaydi (`REMOVED_DAYS`).
- Boshqalar fikrga ❤️, 🔥 yoki ⭐ qo'yadi, har kim bittadan. Fikr o'zgarsa, ular qaytadan sanaladi. Bular XP bermaydi.

### Ochiq kanal topshirig'i

@qooduq kanalining a'zolari har kuni "Mashqlar" bo'limidagi tugmani bosib +75 XP oladi (`src/lib/openChannel.ts`, `src/lib/openChannelStore.ts`).

- Har safar tugma bosilganda bot Telegramdan o'quvchi shu kuni ham kanalda ekanini so'raydi. Kanaldan chiqib ketgan o'quvchi XP olmaydi, avval berilgan XP esa qaytarib olinmaydi. Kanalda bo'lmagan o'quvchiga tugma kanalni ochib beradi.
- Buning uchun **@Qooduqbot shu kanalda administrator** bo'lishi kerak, maxsus huquq kerak emas. Bot buni ko'pi bilan 10 daqiqada o'zi sezadi va adminlarga yozadi. Bot kanaldan chiqarilsa, topshiriq ham yo'qoladi.
- Bu XP reytingga qo'shiladi, lekin seriya va kunlik maqsadga ta'sir qilmaydi.

### Hikoya topshirig'i

O'quvchi Bo'taning bugungi videosini (`public/story`) Telegram hikoyasiga o'zining taklif havolasi bilan joylab, matnida @Qooduqbot ni qoldirsa, kuniga bir marta XP oladi (`src/lib/story.ts`, `src/lib/storyStore.ts`). Qancha XP berilishini adminlar **Boshqaruv** → **Hikoya topshirig'i** sahifasida belgilaydi: 10 dan 1000 gacha, boshida 120. Bu XP reytingga qo'shiladi, kunlik maqsad va seriyaga esa qo'shilmaydi.

- Bot hikoyani o'zi belgilanganda yoki o'quvchi uni botga ulashganda ko'radi. Faqat o'quvchining o'z yangi hikoyasi hisoblanadi. Unda aynan bugungi video borligini bot tekshira olmaydi.
- Telegram hikoya o'chirilganini aytmaydi. Shuning uchun bot 5 va 30 daqiqadan, keyin 1, 3 va 6 soatdan so'ng hikoyali xabarni nusxalab ko'radi (o'quvchi buni sezmaydi). Hikoya 6 soat o'tmasdan o'chirilgan bo'lsa, o'sha hikoya uchun berilgan XP qaytarib olinadi va bot sababini yozadi. Aniq bilib bo'lmasa, XP o'quvchida qoladi.
- Bot faqat o'zi belgilangan hikoyani ko'radi, shuning uchun havola @Qooduqbot yozuvining o'rniga emas, yoniga qo'yiladi. Bosiladigan havolani Telegram faqat Telegram Premium egalariga ruxsat beradi: ularda video ustida tugma ham chiqadi. Boshqalarda havola oddiy matn bo'lib ko'rinishi mumkin.
- Topshiriq avval faqat adminlarga ko'rinadi. Uni hammaga **Boshqaruv** → **Hikoya topshirig'i** sahifasi ochadi, oxirgi hikoyalar ham o'sha yerda.
- Video har kuni almashadi: `story.ts` dagi `STORIES` ro'yxati navbat bilan aylanadi, bir kunda hammada bir xil video. Yangi video qo'shish uchun `public/story` ga `nomi.mp4` (tik, 60 soniyagacha) va undan bitta kadrni `nomi.webp` (540 × 960) qilib qo'ying, keyin nomini ro'yxatga yozing. Eski faylni almashtirsangiz, unga yangi nom bering, chunki telefonlar eskisini eslab qoladi. Ro'yxat uzunligi o'zgarsa, bugungi video ham o'zgarishi mumkin.

### Yangi yil rejimi

Admin **Boshqaruv** → **Yangi yil rejimi** sahifasida (`/admin` da ham bor) hamma o'quvchining ilovasida qor va chiroqlarni yoqadi yoki o'chiradi (`meta` jadvali, `newYear`; `src/lib/newYearStore.ts`, `src/components/tg/newyear`).

- O'quvchi buni ilovani keyingi safar ochganda yoki dars tugatganda ko'radi. Rejim o'zi o'chmaydi.
- Missiyalar xaritasiga (A1–C1) qor bosadi. Xaritaning qorli rasmlari `public/map/*-snow.webp`, ular faqat rejim yoqilganda yuklanadi.
- Dars, imtihon va video paytida qor yog'maydi. Telefonida harakatni kamaytirgan o'quvchida qor yo'q, chiroqlar esa miltillamay yonib turadi.

### Birinchi dars va qaytib kelish

Yangi o'quvchi ikki marta bosib darsga kiradi: bitta salomlashish sahifasi → darajasi → birinchi dars o'zi ochiladi.

- **Birinchi dars juda qisqa:** tanlangan daraja birinchi darsining eng oson 5 ta mashqi (`buildFirst`, `src/lib/exercises.ts`). Kirish sahifasi yo'q, XP esa to'liq beriladi va dars tugatilgan hisoblanadi.
- Hali hech narsa o'rganmagan o'quvchi ilovani qayta ochsa ham, dars o'zi ochiladi. O'qituvchilarga, sinov havolasi yoki botning maxsus tugmasi bilan kirganlarga ochilmaydi.
- **Kunning birinchi mashg'ulotidan keyin** seriya sahifasi chiqadi (`player/DayPage.tsx`): shu hafta kalendari va ertaga nima kutayotgani, ya'ni kattaroq bonus va uzunroq seriya.
- **Dars oxirida** "Keyingi dars" tugmasi bor.
- **Olinmagan kunlik bonus** xaritaning tepasida va "Mashqlar"da "Keyingi dars" tugmasi yonida, oltin tugmada turadi. Yangi o'quvchi uni birinchi darsdan keyin ko'radi.

### Tanishuv sahifalari

Ilova uchta paytda shahar rasmi ustida o'zini tanishtiradi (`src/components/tg/intro` papkasi, matnlar `texts.ts` faylida):

- **Birinchi kirish.** Bitta sahifa. Ko'rilgani `users.welcomedAt` da saqlanadi, shuning uchun boshqa qurilmada takrorlanmaydi. Profildagi "Ilova bilan tanishuv" qatori to'rt sahifali to'liq tanishuvni ochadi.
- **Premium sotib olinganda.** Har bir yangi obuna uchun bir marta (`star_payments.isNew`), oylik avtomatik to'lovda chiqmaydi.
- **Premium sovg'a qilinganda.** O'quvchi ilovani keyingi safar ochganda sovg'a qutisi tushib ochiladi, ichida kimdan ekani va tilak yoziladi (`premium_gifts` jadvali, ko'rilgani `seenAt` da).

Harakat, tebranish va tovush vaqtlari bitta joyda: `src/components/tg/intro/celebration.ts`, rasmlar `public/intro` papkasida.

2026-yil 29-dekabrda yuraklar olib tashlandi. Undan oldin o'rgangan har bir o'quvchi buni 31-yanvargacha bir marta o'qiydi, o'sha oynada do'stlarni taklif qilish tugmasi ham bor (`src/lib/appNews.ts`, `News.tsx`). Shundan keyin bu ikki faylni o'chirish mumkin.

### Do'stlarni taklif qilish

Havolasi orqali yangi o'quvchilarni olib kelgan o'quvchi sovg'a oladi, Bo'ta esa bu haqda botdan yozadi:

| Do'stlar | Sovg'a |
| --- | --- |
| 1 ta | 1 ta "Muz qalqon" (Premium emas, chunki u mock imtihonni ochib yuborardi) |
| 3 ta | 3 kunlik Premium |
| har 7 ta | 1 haftalik Premium |

Do'stning o'zi ham birinchi darsi yoki mashqidan keyin "Muz qalqon" oladi. Buni bazaning o'zi beradi (`migrations/0032_simple.sql` dagi `welcome_shield` triggeri).

- Sonlar `src/lib/referrals.ts`, qoidalar va xabar matni `src/lib/referralStore.ts` faylida. Kim kimni olib kelgani `referrals` jadvalida ("Start" bosilganda yoziladi, lekin hisob ochilgandagina sanaladi), sovg'aning o'zi `premium_gifts` jadvalida turadi.
- Do'st hisobga o'tishi uchun botga taklif yoki profil havolasidan (QR koddan) kirib, ilovani birinchi marta ochishi kerak. Bir nechta do'stining havolasini bosgan bo'lsa, birinchisi hisoblanadi. Oldindan hisobi borlar, bloklanganlar va o'quvchining o'zi hisoblanmaydi.
- Bitta sovg'a ikki marta berilmaydi. Premiumi bor o'quvchida sovg'a uning oxiriga qo'shiladi. Bir vaqtda bir nechta sovg'a chiqsa ham, bot bitta xabar yozadi.
- Bot faqat uni ishga tushirgan o'quvchiga yoza oladi, qolganlar sovg'ani ilovada ko'radi. Soat 21:00 dan 8:00 gacha xabar tovushsiz keladi.
- Do'sti yig'gan har 7 XP uchun taklif qilgan o'quvchi ham 1 XP oladi (1/7, ya'ni 14,29%), do'stning XP'si kamaymaydi. Buni bazaning o'zi hisoblaydi: `migrations/0019_friend_xp.sql` dagi trigger har kun uchun `friends` turidagi bitta qator yozadi. `migrations/0026_friend_xp_index.sql` dagi indeks tufayli u faqat do'stlarning shu kungi qatorlarini o'qiydi. Do'stning do'stidan XP kelmaydi. Bu XP reytingga qo'shiladi, kunlik maqsad va seriyaga esa qo'shilmaydi.
- O'quvchi havolasini, do'stlarini va ulardan kelgan XP'ni "Do'stlarni taklif qilish" sahifasida ko'radi. Admin o'quvchining sahifasida nechta do'st olib kelgani va uni kim taklif qilganini ko'radi.

### Duel

Ikki o'quvchi 7 kun davomida bellashadi: kim darslar va mashqlardan ko'proq XP yig'sa, o'sha "Muz qalqon" yutadi. Sonlar `src/lib/duels.ts`, qoidalar va bot xabarlari `src/lib/duelStore.ts`, sahifalar `src/components/tg/duel` da.

- Do'st havola orqali (Qooduqda hali yo'q bo'lsa ham) yoki profilidagi "Duelga chaqirish" tugmasi bilan chaqiriladi. Havolani birinchi bo'lib qabul qilgan kishi raqib bo'ladi, yangi o'quvchi esa taklif qilingan do'st ham hisoblanadi.
- Duel qabul qilingan paytda 0 : 0 dan boshlanadi. Bonus, hikoya, kanal va do'stlardan kelgan XP qo'shilmaydi, aks holda Premium bonusi bilan yutib ketardi. Hisobni bazaning o'zi yuritadi (`migrations/0025_duels.sql` dagi `duel_xp` triggeri).
- G'olib kamida 300 XP yig'gan bo'lsa, qalqon oladi, shunda bo'sh hisob bilan duel qilish foyda bermaydi. Durang bo'lsa, ikkalasi ham oladi. Hech narsa tikilmaydi va yutqazgandan hech narsa olinmaydi.
- Bir vaqtda bitta duel. Taklif 3 kun amal qiladi, bir kunda ko'pi bilan 3 kishini chaqirish mumkin. Rad etgan o'quvchini o'sha odam 7 kun qayta chaqira olmaydi.
- "Dueldan chiqish" tugmasi duelni muddatidan oldin tugatadi (`leaveDuel`). Chiqqan o'quvchi qalqon olmaydi, ikkinchisi esa yutadi va 300 XP yig'gan bo'lsa, qalqon oladi, shunda yutqazayotgan o'quvchi oxirgi kuni chiqib ketib, uni qalqondan mahrum qila olmaydi. Bu ikkisi 7 kun davomida qayta bellasha olmaydi, aks holda do'stlar kuniga bir nechta qalqon yutib olardi.
- Bot taklif kelganda (bir kunda ko'pi bilan bitta), duel boshlanganda, oxirgi kuni, natija chiqqanda va raqib dueldan chiqqanda yozadi. `/stop` yozganlar hammasini faqat ilovada ko'radi. Duelni taymer yakunlaydi, o'quvchi ilovani undan oldin ochsa, o'sha paytda yakunlanadi.

### Natija rasmi

O'quvchi natijasini rasm qilib Telegram hikoyasiga qo'yadi yoki do'stiga yuboradi: reytingdagi o'rni (faqat TOP 10: haftalik, oylik yoki umumiy), IELTS mock balli, darajasi yoki seriyasi (3 kundan boshlab). Rasmda uning taklif havolasi QR kod bo'lib turadi.

- Rasmni telefonning o'zi chizadi (`src/components/tg/share/drawCard.ts`), server uni bir kun saqlaydi (`src/lib/cardStore.ts`, `cards` jadvali), chunki Telegram rasmni manzilidan oladi. Har o'quvchida bitta rasm turadi.
- Hikoya faqat telefondagi Telegram 7.8 dan boshlab ochiladi. Matnida bot nomi bor, shuning uchun u kunlik hikoya topshirig'i uchun ham hisoblanadi.
- Do'stga yuborish uchun bot tayyor xabar tuzadi (`savePreparedInlineMessage`, Telegram 8.0). Telegram buni qabul qilmasa, o'rniga oddiy taklif havolasi ochiladi.

### Xatolar

Xato qilgan o'quvchi hech narsa yo'qotmaydi va to'xtatilmaydi: savol dars oxirida yana so'raladi, so'z yoki gap esa "Xatolar ustida ishlash" ro'yxatiga tushadi. Diqqat bilan javob berish foydaliroq, chunki XP aniqlikka qarab beriladi. Yuraklar 2026-yil 29-dekabrgacha bor edi. `hearts` jadvali bazada turibdi, lekin endi o'qilmaydi va yozilmaydi.

### Olib tashlangan narsalar

Daraxt, QCOIN, market va sinflar jangi 2026-yil 29-dekabrdan beri yo'q. Ularning jadvallari (`gardens`, `chests`, `coin_events`, `collectibles`, `classes` va boshqalar) bazada o'zgarmagan holda turadi, shuning uchun ularni qaytarish mumkin: [docs/design/testing.md](docs/design/testing.md) oxiriga qarang.

- O'quvchilarning QCOIN'lari qalqonga almashtirildi: har 10 tasi uchun bittadan, qolgani ham to'liq sanaladi (`migrations/0032_simple.sql`).
- Sotib olingan buyumlar egasida qoladi va profilidagi "Kolleksiyam" sahifasida ko'rinadi. Buyumi yo'q o'quvchida bu sahifa ham yo'q.
- Buyumlar `src/lib/collectibles.ts` faylida, nomlari va matnlari `src/components/tg/collection/texts.ts` faylida, rasmlari `public/collection` papkasida.
- Mashina rasmlari Wikimedia Commons fotolaridan tayyorlangan, mualliflar va litsenziyalar `src/components/tg/collection/credits.ts` faylida. CC BY-SA fotodan olingan rasm ham shu litsenziyada. Chevrolet va Dyson — o'z egalarining tovar belgilari.

### Profil

- Boshqa o'quvchilar faqat ism, username, rasm, bio, mukofotlar, buyumlar va (Premium bilan) ko'rinishni ko'radi. Familiya va telefon serverdan chiqmaydi. Rasm, mukofot va buyumlarni o'quvchi "Maxfiylik" bo'limida yashira oladi.
- "Mening profilim" sahifasida "Telegram profilim ko'rinsin" yoqilsa, profilni ochganlar Telegram profiliga ham o'ta oladi. U boshida o'chiq va yoqishdan oldin so'raladi, chunki bolalarga notanish odamlar yozishi mumkin. O'chiq bo'lsa, Telegram username'i serverdan chiqmaydi. Username har kirishda yangilanadi (`users.telegram`). Username'i yo'q odamga havola qilib bo'lmaydi.
- Ism va bioga havola, @username yoki telefon raqam yozib bo'lmaydi (`src/lib/profile.ts`). Baribir nomaqbul narsa paydo bo'lsa, admin panelda o'quvchi yonidagi tugma yuklangan rasm va bioni o'chiradi.
- Belgi va emojilar ro'yxati `src/lib/symbols.ts` faylida, fon ranglari va naqshlar `src/lib/profile.ts` faylida, ularning tuslari `src/components/tg/profile/profile.css` faylida. Tanlangan `id` lar bazada saqlanadi, shuning uchun ularni o'zgartirmang.
- Belgilarning o'zi `src/components/tg/profile/symbols.svg` faylida ([Phosphor Icons](https://phosphoricons.com), MIT). Matnlar `src/components/tg/profile/texts.ts` faylida.
- Yuklangan rasm telefonning o'zida 320×320 JPEG qilinadi va `photos` jadvalida saqlanadi. Rasm yuklanmagan bo'lsa, Telegramdagi rasm ko'rinadi.
- Har bir qurilma `sessions` jadvalida bitta qator. Qator o'chsa, o'sha qurilma hisobdan chiqadi.
- Tovush, tebranish va tungi ko'rinish hisobda emas, shu qurilmaning o'zida saqlanadi (`src/lib/deviceSettings.ts`).

### Username'lar

- Qoidalar `src/lib/usernames.ts` faylida: 6 tadan 32 tagacha belgi, 4 va 5 belgililarini faqat Premium obunachilar oladi. Bu nomlarning Telegram username'iga aloqasi yo'q: begona odam bolani Telegramdan topa olmasligi uchun o'zining Telegram username'ini, telefon raqamni va haqoratli so'zlarni olib bo'lmaydi.
- Har kimda bitta bepul username bo'ladi, uni almashtirish mumkin. Ilgari qo'shimcha username olganlarda ular qoladi, qaysi biri ko'rinishini o'zi tanlaydi.
- Admin istalgan nomni hech kim ololmaydigan qilib saqlab qo'yishi, uni yana bo'shatishi va o'quvchining username'ini olib tashlashi mumkin.
- O'quvchilar bir-birini "Reyting" sahifasida username'ning birinchi ikki harfidan boshlab qidiradi.

### O'qituvchilar va yopiq testlar

Bosh admin istalgan o'quvchini **Boshqaruv** → o'quvchi sahifasidagi "O'qituvchi" tugmasi bilan o'qituvchi qiladi (`users.role = 'teacher'`). O'qituvchi o'quvchi bo'lib ham qoladi, admin sahifalarini ko'rmaydi. Uning profilida **Testlarim** bo'limi ochiladi (adminlarda ham bor).

- O'qituvchi savollarni bittalab yozadi yoki tayyor matnni qo'yadi: variantlar A), B), C) bilan boshlanadi, to'g'risi yoniga `*` qo'yiladi yoki oxirida "1-B, 2-C" deb yoziladi (`readQuestions`, `src/lib/tests.ts`). Bitta testda 100 tagacha savol, har birida 2 tadan 6 tagacha variant.
- Test ilovada hech qayerda ko'rinmaydi, faqat havolasi bilan ochiladi: `https://t.me/<bot>?startapp=t_<test ID>`. To'g'ri javoblar o'quvchi topshirmaguncha serverdan chiqmaydi.
- Har bir o'quvchi testni bir marta topshiradi. O'qituvchi kim nechta to'g'ri va nechta xato qilganini, foizini, vaqtini va har bir javobini ko'radi. Qayta topshirishga o'zi ruxsat beradi.
- O'quvchilar boshlagan testda so'zlarni va to'g'ri javobni tuzatish mumkin, natijalar qayta hisoblanadi. Savol qo'shish uchun testning nusxasi yaratiladi.
- Premium o'quvchi har bir to'g'ri javob uchun 5 XP oladi, bitta testdan ko'pi bilan 100 XP va faqat bir marta (`ANSWER_XP`, `MOST_TEST_XP`).

### Native (shadowing, Bo'ta AI va suhbat)

Pastki paneldagi "Native" bo'limi hammaga ochiq: o'quvchi native speaker videosini tinglaydi, unga ergashib gapiradi, ovozini yozib solishtiradi. Bu ovoz telefondan chiqmaydi.

- **Bo'ta AI (hammaga bepul):** o'quvchi mavzu tanlab inglizcha gapiradi (20 soniyagacha), Bo'ta yozma javob beradi, xatoni to'g'rilab, sababini o'zbekcha tushuntiradi. Inglizcha qanday aytishni bilmasa, o'zbekcha yozadi (`src/lib/botaAi.ts`, `src/lib/botaAiStore.ts`). Javobni ovoz bilan aytishi faqat to'liq Premium'da.
- **Faqat Premium uchun:** native speaker bilan suhbat va Bo'ta AI ovozi. Ular Stars bilan to'langan Premium, bir haftadan uzun sovg'a, o'qituvchi va adminlarga ochiq (`opensTalks`, `src/lib/payments.ts`). Do'stlar uchun beriladigan 3 va 7 kunlik Premium ochmaydi. Qolganlarda qulf turadi: bossa, telefon xato titrashini beradi va hech narsa ochilmaydi. Buni server ham tekshiradi.
  - **Modellar:** Whisper eshitadi, Gemma 4 javob yozadi, Aura-1 gapiradi. Hammasi Cloudflare Workers AI'da, alohida kalit kerak emas. Suhbat boshidagi gaplar oldindan yozilgan (`public/bota-ai`, `scripts/bota-ai.ts`).
  - **Limit (`PLANS`):** hammaga kuniga 5 ta yozma javob, to'liq Premium'ga 15 ta ovozli javob. Toshkent vaqti bilan 05:00 da yangilanadi. Yozma javob 15 "neuron" deb, ovozlisi 120 deb hisoblanadi. Kunlik bepul 10 000 tadan Bo'ta AI ko'pi bilan 7 000 tasini oladi, qolgani IELTS imtihonlariga. Bepul javoblar 5 500 da to'xtaydi, shunda Premium o'quvchilarga ham qoladi. Bu kuniga 70 ga yaqin o'quvchiga yetadi. Cloudflare'da pullik tarif yoqilsa, sonlarni oshirish mumkin.
  - **Himoya:** ovoz va matn saqlanmaydi, bazada faqat javoblar soni va narxi turadi (`bota_turns`). Kimdir kaltaklanayotganini yoki yashagisi kelmayotganini aytsa, AI emas, oldindan yozilgan javob chiqadi: ishongan kattasiga aytish va 1246, 102, 103 raqamlari (`HELP`). Raqamlar o'zgarsa, o'sha yerda yangilang.
- **Native speakergacha:** sahifa tepasida Listening va Speaking necha foizga yetgani turadi (`src/components/tg/native/progress.ts`). Yarmi kursdagi o'rin (o'quvchi tanlagan darajadan boshlab), qolgani mashqlar: Listening uchun tinglash mashqlari va Film Dictation natijalari, Speaking uchun gapirish mashqlari va shadowingda aytilgan 100 ta gap. Gaplar soni `scores` jadvalida turadi (`shadowing`), ovozning o'zi yuborilmaydi. 100% ilovadagi hamma narsa bajarilganini bildiradi.
- **Speakerlar:** ro'yxat `src/lib/native.ts` da: ism, kimligi, YouTube video ID. Videoni almashtirsangiz, muallifi saytlarga qo'yishga ruxsat berganini va so'kinish yo'qligini tekshiring.
- **Native bilan suhbat:** o'quvchi native speaker bilan yozishadi yoki ovozli xabar (60 soniyagacha) yuboradi (`src/lib/talkStore.ts`, `src/components/tg/native`). Birorta native speaker tayinlanmaguncha u yerda "Tez orada" deb turadi.
  - **Tayinlash:** odam avval botni ochadi, keyin bosh admin **Boshqaruv** → uning hisobi → "Native speaker"ni yoqadi, erkak yoki ayolligini va o'quvchilar ko'radigan qisqa ma'lumotni yozadi. Ko'p o'quvchilar bola, shuning uchun faqat o'zingiz tanigan odamni tayinlang. Uning ilovasi ingliz tilidagi suhbatlar bilan ochiladi, eslatma va ommaviy xabarlar unga bormaydi.
  - **Kim kim bilan:** yigitlar faqat erkaklar bilan, qizlar faqat ayollar bilan. O'quvchi buni bir marta tanlaydi, keyin faqat admin o'zgartiradi.
  - **Himoya:** telefon raqam, havola va username yuborilmaydi; native speaker o'quvchining faqat ismi va darajasini ko'radi; "Shikoyat" suhbatni darrov yopadi va adminlarga xabar beradi. Adminlar barcha suhbatlarni **Boshqaruv** → **Native suhbat** sahifasida o'qiydi (`/admin` da ham bor).
  - Javobsiz ketma-ket 20 tadan ko'p xabar yozib bo'lmaydi. Ovozli xabarlar 30 kundan keyin o'chadi. Bot faqat birinchi o'qilmagan xabar haqida yozadi, kechasi ovozsiz.

### Video darslar va Premium kanal

"Mashqlar" bo'limidagi "Video darslar" qatori faqat Premium o'quvchilarga ochiladi va yopiq Telegram kanalga olib boradi. Havola faqat bazada turadi (`meta` jadvali, `videoChannel`), uni admin **Boshqaruv** → **Video darslar** sahifasida o'zgartiradi. Repozitoriy ochiq, shuning uchun havolani kodga yozmang.

- Bot kanalni kuzatishi uchun u yerda administrator bo'lishi va foydalanuvchilarni bloklash (Ban users) huquqini olishi kerak. Keyin admin shu sahifada "Kanalni ulash" tugmasini bosadi va bot yuborgan tugma bilan kanalni tanlaydi. Ochiq kanalni ulab bo'lmaydi.
- Premiumi yo'q odam havola bilan kirsa, bot uni darrov chiqaradi. Premium tugasa, 10 daqiqa ichida chiqaradi, Stars bilan to'langan obunada esa bir kun kutadi, chunki Telegram pulni kechikib olishi mumkin. Hech kim bloklanmaydi: Premium yangilansa, o'sha havola yana ishlaydi. Adminlar va o'qituvchilar chiqarilmaydi.
- Telegram botga kanal a'zolari ro'yxatini bermaydi. Bot yangi kelganlarni eshitadi, ulanganda esa har bir o'quvchimiz haqida alohida so'raydi (`src/lib/channelStore.ts`). Botdan oldin kirgan va ilovani hech qachon ochmagan odamni u bilmaydi: sahifadagi ikkita son shuni ko'rsatadi.
- Premium tugashidan 3 kun va 1 kun oldin Bo'ta uni yangilashni eslatadi (matnlar `src/lib/premiumTexts.ts` faylida), soat 10:00 dan 20:00 gacha. Obunasi o'zi yangilanadiganlarga yozilmaydi. Telegram yangi oy uchun Stars yecholmasa yoki o'quvchi obunani bekor qilsa, bot buni Telegramdan biladi (`star_payments.renews`). `/stop` yozganlarga faqat oxirgi kundagi xabar boradi.

### Adminlar

- Admin barcha o'quvchilarning telefon raqami va parolini ko'radi, shuning uchun faqat ishonchli odamni tayinlang.
- Yangi admin yoki o'qituvchini faqat bosh admin (`users.isOwner = 1`) tayinlaydi yoki lavozimidan oladi. Birinchi bosh adminlar — `admin` logini va quyidagi buyruq bilan belgilangan Telegram hisobi:

  ```bash
  npx wrangler d1 execute qooduq-db --remote --command "UPDATE users SET role = 'admin', isOwner = 1 WHERE id = 'tg-<Telegram ID>'"
  ```

- Admin bo'lgan Telegram hisobi o'quvchi bo'lib ham qoladi: darslari va reytingdagi o'rni saqlanadi.

### Premium (Telegram Stars)

- Narx: 30 kunlik obuna 99 Stars, taxminan 24 900 so'm (`PREMIUM_STARS` va `PREMIUM_PRICE`, `src/lib/premium.ts`). Avtomatik yangilanadi. Obuna olingan paytdagi narxini saqlaydi, yangi narx yangi obunalarga tegishli.
- Birinchi marta "Premium olish" bosilganda yoki kechki eslatmalar yuborilayotganda bot webhooki (`/api/telegram/webhook`) avtomatik o'rnatiladi. Shundan keyin `/start`, `/stop`, `/terms` va `/paysupport` ham ishlaydi.
- To'lovlar `star_payments`, adminlar bergan sovg'alar `premium_gifts` jadvalida saqlanadi. Ikkalasini `premium` ko'rinishi (view) birlashtiradi: Premium bor-yo'qligi faqat undan o'qiladi.
- Admin faqat o'zi yoki do'stlar uchun berilgan Premiumni o'chira oladi. Stars bilan to'langani, boshqa o'quvchining sovg'asi ham, o'z muddatigacha ishlaydi.

**O'quvchidan o'quvchiga sovg'a** (`src/lib/giftStore.ts`):

- Haftalik, oylik yoki umumiy reytingda birinchi 10 talikka kirgan o'quvchining profilida "Premium sovg'a qilish" qatori chiqadi (`GIFT_PLACES`). O'ziga sovg'a qilib bo'lmaydi.
- 30 kun obuna bilan bir xil, 99 Stars, 7 kun shunga mos ravishda 23 Stars turadi (`STUDENT_GIFTS`, `src/lib/premium.ts`). Bir marta to'lanadi, o'zi yangilanmaydi. Eski narxdagi havola bilan to'lab bo'lmaydi.
- Sovg'a qilganning ismi va rasmi olgan o'quvchining profilida sovg'a muddati davomida turadi: 7 yoki 30 kun (`premium_gifts.shownUntil`).
- Olgan o'quvchiga bot yozadi va ilovada sovg'a qutisi ochiladi. Premiumi borga sovg'a uning oxiriga qo'shiladi, obunasi yangilansa, sovg'a ham u bilan suriladi.
- Shartlar to'lovdan oldin yana tekshiriladi. Pul qaytarilsa, sovg'a tugaydi, ism ham o'chadi. Olgan hisob shu orada o'chirilgan bo'lsa, bot Stars'ni o'zi qaytaradi.

O'quvchini to'xtatish uchun admin panelda uni **bloklang**: o'chirilgan Telegram hisobi keyingi kirishda qayta yaratiladi.

---

## 📐 ELEVEL, IELTS ilovasi (`/ielts`)

Alohida bot uchun ikkinchi Mini App: faqat IELTS. To'rtta sahifa: Asosiy (band spidometri), Statistika, Reyting (haftalik ligalar) va Profil. Manzili `https://qooduq.beckzodiy.com/ielts`, unga hech qayerdan havola yo'q va qidiruv tizimlari uni ko'rsatmaydi. Repozitoriy ochiq bo'lgani uchun manzil sir emas, lekin Telegram imzosisiz ilova hech narsa ko'rsatmaydi.

**Botni ulash:**

1. [@BotFather](https://t.me/BotFather) da `/newbot`, keyin **Bot Settings** → **Configure Mini App** → **Enable Mini App** → `https://qooduq.beckzodiy.com/ielts`.
2. Tokenni Cloudflare'da saqlang: **Workers & Pages** → **qooduq** → **Settings** → **Variables and Secrets** → `IELTS_BOT_TOKEN` (turi: Secret), yoki `npx wrangler pages secret put IELTS_BOT_TOKEN --project-name qooduq`. Tokenni kodga yoki chatga yozmang: u bilan istalgan o'quvchi, hatto admin nomidan kirish mumkin.
3. Saytni qayta deploy qiling.

Qolganini bot o'zi sozlaydi (`src/lib/ielts/bot.ts`): webhook, menyu tugmasi, buyruqlar, nomi va, bo'sh bo'lsa, tavsif. Taymer buni 10 daqiqa ichida qiladi va har kuni tekshirib turadi.

**Qooduq bilan umumiy:**

- Hisob bitta, chunki Telegram ikkala botga ham bir xil ID beradi. Faqat IELTS ilovasini ochgan o'quvchi (`users.onlyIelts = 1`) Qooduqning reytingida, eslatmalarida va ommaviy xabarlarida qatnashmaydi. Qooduqni ochishi bilan u yerda ham oddiy o'quvchi bo'ladi.
- Premium bitta: qaysi botda olinsa ham, ikkalasida ishlaydi. Pulni qaytarish (`refundStarPayment`) faqat to'lovni olgan bot tokeni bilan ishlaydi.
- Mock imtihon, uning qoidalari va natijalari bir xil. Natija haqida IELTS boti yozadi, u yerda chat bo'lmasa, Qooduq boti.
- Taklif qilingan do'stlar ikkala ilovada ham hisoblanadi.

**Seriya, XP va ligalar:** hammasini server hisoblaydi (`src/lib/ielts/progress.ts`), telefon faqat javoblarni yuboradi. Ligalar bir haftada 20 kishi mashq qilganda o'zi ochiladi va keyin yopilmaydi. Haftani taymer yoki dushanba kuni birinchi kirgan o'quvchi yakunlaydi. Bot soat 19:00 dan 21:00 gacha seriyani eslatadi (`src/lib/ielts/news.ts`), o'quvchi buni Profilda yoki `/stop` bilan o'chiradi.

**Telegram Stars:** Premium 99, bitta mock imtihon 49, seriyani asrash 15. Narxlar `src/lib/premium.ts` va `src/lib/ielts/index.ts` (`EXTRAS`) da. Boshlangan imtihondan chiqib ketgan o'quvchining mock to'lovi kuyadi, bu sotib olishdan oldin yozib qo'yilgan. Savollar uchun botda `/paysupport` bor.

**Sertifikat:** mock imtihonni tugatganga. Ustida "Not an official IELTS result" yozuvi bor, QR kod `/ielts/c/<raqam>` sahifasini ochadi: u yerda ism va bandlar hammaga ko'rinadi.

**Mashqlar:** Listening (4 qism) va Reading (6 matn) cheklanmagan. Writing (10 mavzu) va Speaking (6 suhbat) ni AI baholaydi: 7 kunda 1 marta bepul, Premium bilan kuniga 3 marta. Hammaga kuniga jami 20 ta baho: Workers AI'ning bepul limiti (10 000 neuron) mock imtihonlarga ham yetishi kerak. Sonlar `src/lib/ielts/index.ts` da. Speaking ovozlari baho qo'yilgach o'chiriladi, tashlab ketilganlari bir soatdan keyin.

Matnlar `src/lib/ielts` da, audiolar `public/ielts` da. Matn o'zgarsa: `uv run scripts/ielts.py`. Ko'rinishi va qoidalari haqida: [docs/design/ielts.md](docs/design/ielts.md).

---

## 🧪 Test nusxa (`/test`)

Qooduq ilovasining Telegramsiz ochiladigan nusxasi: xarita, mashqlar, reyting va profil haqiqiysining o'zi. Telegram, server va baza kerak emas (`src/components/test/server.ts`), hisob va reyting o'ylab topilgan. Haqiqiy ilovaga (`/tg`) ta'sir qilmaydi. Kerak bo'lmasa, `src/app/test` va `src/components/test` ni o'chirish kifoya.

---

## 📞 Aloqa
- **Telefon:** +998 77 028 0039
- **Email:** info@qooduq.uz
- **Yordam (Telegram):** [@botaAI_support](https://t.me/botaAI_support), manzil `src/lib/support.ts` faylida
- **Developer:** [@beckzodiy](https://t.me/beckzodiy), manzil o'sha faylda
- **Telegram kanal:** [@qooduq](https://t.me/qooduq)
- **YouTube:** [@MilliySfera](https://www.youtube.com/@MilliySfera)

---

© 2026 **Qooduq** — Barcha huquqlar himoyalangan.
