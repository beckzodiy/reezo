/** Short English phrases for special moments, with their meaning */
const CAPTIONS = {
  five: ["Five in a row! Amazing!", "Ketma-ket beshta! Ajoyib!"],
  ten: ["Ten in a row! You are a star!", "Ketma-ket o'nta! Siz yulduzsiz!"],
  done: ["Lesson complete! Great job!", "Dars yakunlandi! Barakalla!"],
  perfect: ["Perfect! No mistakes!", "A'lo! Bironta ham xato yo'q!"],
  mistakes: ["Let's fix your mistakes!", "Keling, xatolarni tuzatamiz!"],
  cards: ["Great! You know these words!", "Zo'r! Bu so'zlarni bilasiz!"],
  film: ["You have good ears! Well done!", "Yaxshi eshitdingiz! Barakalla!"],
  passed: ["You passed! Congratulations!", "Sinovdan o'tdingiz! Tabriklayman!"],
  tryAgain: ["Good try! Let's practice more!", "Yaxshi urinish! Keling, yana mashq qilamiz!"],
  ielts: ["Well done! That was hard work!", "Barakalla! Bu oson ish emas edi!"],
  reward: ["Wow! A new reward!", "Voy! Yangi mukofot!"],
  treeGrows: ["Look! Your tree is growing!", "Qarang! Daraxtingiz o'syapti!"],
};

export type CaptionId = keyof typeof CAPTIONS;

export default function Caption({ id }: { id: CaptionId }) {
  const [english, uzbek] = CAPTIONS[id];
  return (
    <>
      <b lang="en" className="block text-tg-blue-text">
        {english}
      </b>
      {uzbek}
    </>
  );
}
