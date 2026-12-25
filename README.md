# 🎓 Qooduq — Onlayn Ingliz Tili Maktabi

**Qooduq** — O'zbekiston bolalari va o'smirlari uchun maxsus yaratilgan interaktiv onlayn ta'lim platformasi.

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
  - **"Boshqarish"** tugmasi: o'quvchining statistikasi, Premium sovg'a qilish yoki o'chirish, username'larini olib tashlash, yangi admin tayinlash.
  - **"Username'lar"** bo'limi: qo'shimcha username narxi va sotuvdagi maxsus username'lar.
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

Ma'lumotlar Cloudflare D1 bazasida (`qooduq-db`), maxfiy qiymatlar Cloudflare Pages secretlarida saqlanadi. `migrations` papkasida yangi fayl paydo bo'lsa, deploydan **oldin** birinchi buyruqni yana ishga tushiring. Birinchi deploydan oldin bir marta:

```bash
npx wrangler d1 migrations apply qooduq-db --remote

openssl rand -hex 32 | npx wrangler pages secret put AUTH_SECRET --project-name qooduq
npx wrangler pages secret put ADMIN_PASSWORD --project-name qooduq
npx wrangler pages secret put TELEGRAM_BOT_TOKEN --project-name qooduq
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
- O'quvchi profilini ochish (profildagi QR kod): `https://t.me/<bot>?startapp=u_<ochiq ID>`

### Ingliz tili kursi

- Darslar `src/lib/course` papkasida, har bir daraja (A1, A2, B1) alohida faylda: so'zlar, gaplar va Bo'taning tushuntirishlari. Mashqlar ulardan avtomatik tuziladi (`src/lib/exercises.ts`).
- Yangi darsni bo'lim oxiriga, yangi bo'limni kurs oxiriga qo'shing: o'quvchining natijasi darsning tartib raqami bilan saqlanadi.
- Har bir so'z va gapning ovozi `public/course` papkasida. Yetishmayotganlarini `uv run scripts/record-course.py` buyrug'i bepul yozib beradi (`uv`, Node.js 23.6+ va `ffmpeg` kerak). Matnni o'zgartirsangiz, avval uning eski yozuvini o'chiring.

### Reading, Listening, Writing, Speaking va Mock Exam

- Matnlar `src/lib/skills` papkasida, har bir bo'lim alohida faylda. Yangi mashqni ro'yxat oxiriga qo'shing (natija uning tartib raqami bilan saqlanadi) va `index.ts` faylidagi sonini oshiring.
- Reading matnidagi so'z bosilganda chiqadigan tarjimalar `dictionary.ts` faylida.
- Ovozlar `public/skills` papkasida. Ularni ham `record-course.py` yozadi, har bir qism qaysi soniyada boshlanishini esa `times.json` fayliga qo'yadi.
- Mashqlar boshidan ochiq va yurak olmaydi. Mock Exam 15 daqiqa davom etadi, undan o'tish uchun 70% kerak (`EXAM_PASS`).
- Yozma matnda faqat uzunlik, bosh harflar va tinish belgilari tekshiriladi (`check.ts`), talaffuzga baho qo'yilmaydi. O'quvchining matni ham, ovozi ham telefondan chiqmaydi.

### XP, kunlik maqsad va seriya

- Nima uchun qancha XP berilishi `src/lib/xp.ts` faylida: yangi dars yoki video 50 XP, Reading, Listening, Writing va Speaking mashqlari 30 XP, sinovdan o'tish 100 XP, xatolar ustida ishlash 20 XP (kuniga 3 martagacha), tugatilgan darsni takrorlash 10 XP (har bir dars uchun kuniga bir marta).
- Kunlik maqsadni (50, 100, 150 yoki 250 XP) o'quvchi profilda tanlaydi. Kunlik bonus reytingga qo'shiladi, maqsadga esa qo'shilmaydi.
- Seriya — ketma-ket o'rganilgan kunlar. Kun hisobga o'tishi uchun bitta tugatilgan mashg'ulot yoki olingan kunlik bonus kifoya. Kun Toshkent vaqti bilan almashadi.
- "Muz qalqon" (`src/lib/streak.ts`) 10 QCOIN turadi, ko'pi bilan 2 tasini saqlash mumkin. O'quvchi bir kun kelmasa, qalqon o'zi ishlaydi va seriya uzilmaydi. O'tib ketgan kunni keyin sotib olingan qalqon bilan yopib bo'lmaydi.
- Xato javob berilgan so'z va gaplar `mistakes` jadvalida yig'iladi va "Xatolar ustida ishlash" mashqida qayta so'raladi. To'g'ri javobdan keyin ro'yxatdan chiqadi.
- Mukofotlar va ularning shartlari `src/lib/rewards.ts` faylida.
- Reytingda (`src/lib/rating.ts`) birinchi 50 o'quvchi va o'quvchining o'z o'rni ko'rinadi. Strelka kechagi o'ringa nisbatan o'zgarishni bildiradi.
- Telefon tebranishi butun ilovada bitta funksiya orqali ishlaydi: `src/lib/telegramWebApp.ts` faylidagi `vibrate`.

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

- Kuniga ko'pi bilan bitta xabar. O'quvchi 1, 2, 4, 7 va 14 kun kelmasa yoziladi, keyin Bo'ta jim bo'ladi. O'quvchi yana dars qilsa, hisob boshidan boshlanadi. Hali birorta dars qilmaganlarga kelganidan 1, 4 va 14 kun keyin yoziladi.
- Matnlar `src/lib/reminderTexts.ts`, kimga qachon yozilishi `src/lib/reminders.ts` faylida.
- O'quvchi eslatmalarni botga `/stop` deb yozib yoki **Profil** → **Eslatmalar** sahifasida o'chiradi, `/start` ularni yana yoqadi. Adminlar shu sahifada o'zlariga namuna yubora oladi.
- Bot stikerlarni emojisidan, u mos kelmasa, to'plamdagi o'rnidan topadi (`src/lib/botApi.ts`). To'plam topilmasa, xabar stikersiz ketadi.
- Cloudflare Pages belgilangan vaqtda o'zi ishga tusha olmaydi, shuning uchun saytni kichik taymer chaqiradi: `workers/reminders`. Uni alohida joylash kerak, o'zgartirilsa — yana:

  ```bash
  npx wrangler deploy --config workers/reminders/wrangler.toml
  ```

### Tanishuv sahifalari

Ilova uchta paytda 3D orol ustida o'zini tanishtiradi (`src/components/tg/intro` papkasi, matnlar `texts.ts` faylida):

- **Birinchi kirish.** To'rtta qisqa sahifa. Ko'rilgani `users.welcomedAt` da saqlanadi, shuning uchun boshqa qurilmada takrorlanmaydi. Uni profildagi "Ilova bilan tanishuv" qatoridan qayta ochish mumkin.
- **Premium sotib olinganda.** Har bir yangi obuna uchun bir marta (`star_payments.isNew`), oylik avtomatik to'lovda chiqmaydi.
- **Premium sovg'a qilinganda.** O'quvchi ilovani keyingi safar ochganda sovg'a qutisi tushib ochiladi, ichida kimdan ekani va tilak yoziladi (`premium_gifts` jadvali, ko'rilgani `seenAt` da).

Harakat, tebranish va tovush vaqtlari bitta joyda: `src/components/tg/garden/celebration.ts`. Animatsiya kamaytirilgan, trafik tejaladigan yoki 3D ishlamaydigan telefonda o'rniga rasmlar chiqadi (`public/garden/hero-*.webp`, `gift*.webp`), tebranish esa qoladi.

### Yuraklar

Yangi darsda har bir xato bitta yurak oladi. Yurak 4 soatda qaytadi, beshtasi 20 soatda (`src/lib/hearts.ts`). Takrorlashda yurak ketmaydi, Premium bilan yuraklar cheksiz.

### Hayot daraxti

- Hamma qoidalar bitta joyda: `src/lib/garden.ts` faylidagi `RULES` va `HARVEST`. Yangi dars yoki mashq daraxtga 1 ball, sinovdan o'tish 2 ball beradi, 24 ballda hosil pishadi. Hosil sotilgach, daraxt yana gullaydi.
- Daraxt suv, o'g'it va dori bilan parvarish qilinadi. Qarovsiz qolsa so'lib boradi, lekin hech qachon butunlay o'lmaydi.
- Darsdan keyin sandiq ochiladi (kuniga 3 tagacha). Undan daraxtga eng kerakli mahsulot ko'proq chiqadi, QCOIN chiqmaydi.
- Olma daraxti hammaga, qolgan sakkiztasi Premium bilan. Premium tugasa, yana olma daraxti ko'rinadi: o'sish, ombor va QCOIN saqlanadi.
- 3D fayllar `public/garden` papkasida (tekstura va modellar: Poly Haven va ambientCG, CC0), sahna `src/components/tg/garden/scene` papkasida. 3D ishlamaydigan yoki juda sekin telefonda uning o'rniga rasm ko'rinadi.

### QCOIN

To'la savat olma 10 QCOIN, Premium daraxtlar savati 12 QCOIN. Hisob — `coin_events` jadvalidagi qatorlar yig'indisi: har bir tushum va xarid alohida qator, balans boshqa joyda saqlanmaydi.

### Kolleksiya

Do'kon "Market" bo'limida, o'quvchining o'z buyumlari esa profildagi "Kolleksiyam" sahifasida ham turadi.

- Buyumlar, narxlar va kimga sotilishi `src/lib/collectibles.ts` faylida, nomlari va matnlari `src/components/tg/collection/texts.ts` faylida.
- Sotilgan buyumning `id` si va ranglarini o'zgartirmang: o'quvchilar kolleksiyasi ular bilan saqlanadi.
- Boshqalar faqat egasi profiliga qo'ygan buyumlarni ko'radi. Izoh, narx va yashirilgan buyumlar serverdan chiqmaydi.
- Rasmlar `public/collection` papkasida: `<buyum>-<rang>.webp`, kartochka uchun `-small`, yongan faralar `-lights`.
- Mashina rasmlari Wikimedia Commons fotolaridan tayyorlangan, mualliflar va litsenziyalar `src/components/tg/collection/credits.ts` faylida. CC BY-SA fotodan olingan rasm ham shu litsenziyada. Chevrolet va Dyson — o'z egalarining tovar belgilari.

### Profil

- Boshqa o'quvchilar faqat ism, username, rasm, bio, hayot daraxti, mukofotlar, buyumlar va (Premium bilan) ko'rinishni ko'radi. Familiya va telefon serverdan chiqmaydi. Rasm, daraxt, mukofot va buyumlarni o'quvchi "Maxfiylik" bo'limida yashira oladi.
- Daraxt boshqalarga egasi ko'rgandek ko'rinadi: turi, bosqichi, savati va holati bilan. Unga qarash hech narsani o'zgartirmaydi (`seeTree`, `src/lib/gardenStore.ts`).
- Ism va bioga havola, @username yoki telefon raqam yozib bo'lmaydi (`src/lib/profile.ts`). Baribir nomaqbul narsa paydo bo'lsa, admin panelda o'quvchi yonidagi tugma yuklangan rasm va bioni o'chiradi.
- Belgi va emojilar ro'yxati `src/lib/symbols.ts` faylida, fon ranglari va naqshlar `src/lib/profile.ts` faylida, ularning tuslari `src/components/tg/profile/profile.css` faylida. Tanlangan `id` lar bazada saqlanadi, shuning uchun ularni o'zgartirmang.
- Belgilarning o'zi `src/components/tg/profile/symbols.svg` faylida ([Phosphor Icons](https://phosphoricons.com), MIT). Matnlar `src/components/tg/profile/texts.ts` faylida.
- Yuklangan rasm telefonning o'zida 320×320 JPEG qilinadi va `photos` jadvalida saqlanadi. Rasm yuklanmagan bo'lsa, Telegramdagi rasm ko'rinadi.
- Har bir qurilma `sessions` jadvalida bitta qator. Qator o'chsa, o'sha qurilma hisobdan chiqadi.
- Tovush, tebranish va tungi ko'rinish hisobda emas, shu qurilmaning o'zida saqlanadi (`src/lib/deviceSettings.ts`).

### Username'lar

- Qoidalar `src/lib/usernames.ts` faylida: 6 tadan 32 tagacha belgi, 4 va 5 belgililarini faqat Premium obunachilar oladi. Bu nomlarning Telegram username'iga aloqasi yo'q: begona odam bolani Telegramdan topa olmasligi uchun o'zining Telegram username'ini, telefon raqamni va haqoratli so'zlarni olib bo'lmaydi.
- Birinchisi bepul va uni almashtirish mumkin. Qo'shimchalari (jami 5 tagacha) Premium obunachilarga QCOIN evaziga sotiladi, narxini admin belgilaydi. Premium tugasa ham ular o'quvchida qoladi.
- Admin maxsus nom yaratib, uni o'z narxida sotuvga qo'yishi mumkin. Har biri bitta: birinchi olgan o'quvchiniki bo'ladi. Admin o'quvchidan sotib olingan nomni qaytarib olsa, QCOIN ham qaytadi.
- O'quvchilar bir-birini "Reyting" sahifasida username'ning birinchi ikki harfidan boshlab qidiradi.

### Adminlar

- Admin barcha o'quvchilarning telefon raqami va parolini ko'radi, shuning uchun faqat ishonchli odamni tayinlang.
- Yangi adminni faqat bosh admin (`users.isOwner = 1`) tayinlaydi yoki lavozimidan oladi. Birinchi bosh adminlar — `admin` logini va quyidagi buyruq bilan belgilangan Telegram hisobi:

  ```bash
  npx wrangler d1 execute qooduq-db --remote --command "UPDATE users SET role = 'admin', isOwner = 1 WHERE id = 'tg-<Telegram ID>'"
  ```

- Admin bo'lgan Telegram hisobi o'quvchi bo'lib ham qoladi: darslari, daraxti va reytingdagi o'rni saqlanadi.

### Premium (Telegram Stars)

- Narx: `src/lib/premium.ts` faylidagi `PREMIUM_STARS` (30 kunlik obuna, avtomatik yangilanadi).
- Birinchi marta "Premium olish" bosilganda yoki kechki eslatmalar yuborilayotganda bot webhooki (`/api/telegram/webhook`) avtomatik o'rnatiladi. Shundan keyin `/start`, `/stop`, `/terms` va `/paysupport` ham ishlaydi.
- To'lovlar `star_payments`, adminlar bergan sovg'alar `premium_gifts` jadvalida saqlanadi. Ikkalasini `premium` ko'rinishi (view) birlashtiradi: Premium bor-yo'qligi faqat undan o'qiladi.
- Admin faqat sovg'a qilingan Premiumni o'chira oladi. Stars bilan to'langani o'z muddatigacha ishlaydi.

O'quvchini to'xtatish uchun admin panelda uni **bloklang**: o'chirilgan Telegram hisobi keyingi kirishda qayta yaratiladi.

---

## 📞 Aloqa
- **Telefon:** +998 77 028 0039
- **Email:** info@qooduq.uz
- **Telegram:** [@qooduq](https://t.me/qooduq)
- **YouTube:** [@MilliySfera](https://www.youtube.com/@MilliySfera)

---

© 2026 **Qooduq** — Barcha huquqlar himoyalangan.
