// What a mark means, in short words of our own. The full descriptors are published on ielts.org, and examiners should
// know them. Only the marks from 3 to 9 are described, because below that there is hardly anything to mark.

import type { SPEAKING_CRITERIA, WRITING_CRITERIA } from "@/lib/mock";

type Levels = Record<3 | 4 | 5 | 6 | 7 | 8 | 9, string>;

export const WRITING_LEVELS: Record<(typeof WRITING_CRITERIA)[number], Levels> = {
  task: {
    9: "Topshiriqning hamma qismi to'liq va chuqur yoritilgan, fikrlar aniq rivojlantirilgan.",
    8: "Hamma qism yetarlicha yoritilgan, fikrlar asosli. Kamdan-kam kamchilik bor.",
    7: "Asosiy fikr yoki umumiy manzara aniq, muhim jihatlar ajratilgan, ba'zilari kengroq ochilishi mumkin edi.",
    6: "Topshiriq bajarilgan, lekin ayrim qismlar yuzaki yoki ba'zi ma'lumotlar noaniq.",
    5: "Topshiriq qisman bajarilgan: asosiy fikr noaniq, tafsilotlar yetarli emas yoki ortiqcha.",
    4: "Topshiriqqa juda kam javob berilgan, fikr tushunarsiz yoki mavzudan chetga chiqqan.",
    3: "Topshiriq deyarli bajarilmagan yoki noto'g'ri tushunilgan.",
  },
  coherence: {
    9: "Matn oson o'qiladi, bog'lanishlar sezilmaydi, xatboshilar mukammal.",
    8: "Fikrlar mantiqan ketma-ket, bog'lovchilar yaxshi boshqarilgan, xatboshilar o'rinli.",
    7: "Izchillik aniq, har xatboshida markaziy fikr bor. Bog'lovchilar ba'zan ko'p yoki kam.",
    6: "Umumiy ketma-ketlik bor, lekin bog'lanishlar ba'zan xato yoki mexanik.",
    5: "Qandaydir tartib bor, lekin fikr oldinga yurmaydi, bog'lovchilar kam yoki takroriy.",
    4: "Fikrlar tartibsiz, bog'lovchilar oddiy va ko'pincha noto'g'ri.",
    3: "Fikrlar orasida mantiqiy bog'lanish deyarli yo'q.",
  },
  lexical: {
    9: "So'zlar juda boy, aniq va tabiiy, xato deyarli yo'q.",
    8: "Boy va moslashuvchan lug'at, kam uchraydigan so'zlar ham o'rinli. Xato juda kam.",
    7: "Lug'at yetarlicha boy, uslub va so'z birikmalari seziladi. Ba'zi xatolar bor.",
    6: "Mavzuga yetarli lug'at. Kamroq uchraydigan so'zlarda xato bor, ma'no buzilmaydi.",
    5: "Lug'at cheklangan, imlo va so'z yasashdagi xatolar o'quvchini qiynaydi.",
    4: "Faqat oddiy so'zlar, ko'p takror. Xatolar ma'noni buzadi.",
    3: "So'zlar juda kam, xatolar matnni deyarli tushunarsiz qiladi.",
  },
  grammar: {
    9: "Turli tuzilmalar to'liq erkin va aniq, faqat tasodifiy xato.",
    8: "Turli tuzilmalar, gaplarning ko'pi xatosiz.",
    7: "Murakkab tuzilmalar xilma-xil, xatosiz gaplar ko'p, tinish belgilari asosan to'g'ri.",
    6: "Oddiy va murakkab gaplar aralash. Xatolar bor, lekin tushunishga kam xalaqit beradi.",
    5: "Tuzilmalar kam, murakkab gaplarda xato ko'p, o'quvchi ba'zan qiynaladi.",
    4: "Asosan oddiy gaplar, xatolar ko'p va ma'noni buzadi.",
    3: "Gap tuzishga urinish bor, lekin xatolar deyarli hamma joyda.",
  },
};

export const SPEAKING_LEVELS: Record<(typeof SPEAKING_CRITERIA)[number], Levels> = {
  fluency: {
    9: "Ravon gapiradi, to'xtasa ham so'z emas, fikr izlaydi. Mavzu to'liq va izchil ochiladi.",
    8: "Ravon, takror va tuzatishlar kamdan-kam. Mavzu izchil rivojlanadi.",
    7: "Uzoq gapira oladi, bog'lovchilarni erkin ishlatadi. Ba'zan to'xtaydi yoki o'zini tuzatadi.",
    6: "Uzoq gapirishga harakat qiladi, lekin takror va to'xtashlar izchillikni ba'zan buzadi.",
    5: "Nutq davom etadi, lekin sekin gapirish, takror va tuzatishlar hisobiga.",
    4: "Sezilarli pauzalar, sekin nutq, oddiy gaplar oddiy bog'lovchilar bilan.",
    3: "Uzoq pauzalar, faqat oddiy javoblar, ko'pincha fikr yetib kelmaydi.",
  },
  lexical: {
    9: "Har qanday mavzuda aniq va erkin so'zlaydi, iboralar tabiiy.",
    8: "Keng lug'at, kerak bo'lsa boshqa so'zlar bilan tushuntiradi. Noaniqlik juda kam.",
    7: "Turli mavzularda erkin, ayrim iboralarni ham ishlatadi. Ba'zi so'zlar o'rinsiz.",
    6: "Mavzuni uzoq muhokama qilishga lug'at yetadi, xatolar bo'lsa ham ma'no aniq.",
    5: "Tanish va notanish mavzularda gapiradi, lekin lug'at tor, aylanib tushuntirish qiyin.",
    4: "Faqat tanish mavzularda gapira oladi, so'z tanlashda xato ko'p.",
    3: "Faqat o'zi haqidagi eng oddiy so'zlar.",
  },
  grammar: {
    9: "Turli tuzilmalar tabiiy va doim to'g'ri.",
    8: "Turli tuzilmalar erkin, gaplarning ko'pi xatosiz.",
    7: "Murakkab tuzilmalar bemalol, xatosiz gaplar tez-tez. Ayrim xatolar takrorlanadi.",
    6: "Oddiy va murakkab gaplar aralash, murakkablarida xato bor, tushunishga kam xalaqit beradi.",
    5: "Oddiy gaplar asosan to'g'ri, murakkablari kam va ko'pincha xato.",
    4: "Oddiy gaplar bor, ergash gaplar juda kam, xatolar tez-tez.",
    3: "Yodlangan iboralardan tashqari xatolar juda ko'p.",
  },
  pronunciation: {
    9: "Talaffuz nozik va aniq, tushunish uchun hech qanday kuch kerak emas.",
    8: "Doim oson tushuniladi, urg'u va ohang boshqariladi. Ona tili ta'siri juda kam.",
    7: "6 dagi hamma narsa, 8 dagi ba'zi jihatlar ham bor.",
    6: "Asosan tushunarli, urg'u va ohang ba'zan o'rinli. Ayrim tovushlar noaniq.",
    5: "4 dagi hamma narsa, 6 dagi ba'zi jihatlar ham bor.",
    4: "Xatolar tez-tez, tinglovchi ba'zan qiynaladi.",
    3: "Ko'p so'zlarni tushunish qiyin.",
  },
};
