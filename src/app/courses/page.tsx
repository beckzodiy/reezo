import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, GraduationCap, LogIn } from "lucide-react";
import Reveal3D from "@/components/three/Reveal3D";
import { MOCK_FRIENDS } from "@/lib/mock";
import { BOT, EXERCISE_COUNT, LEVEL_ROWS, MISSIONS } from "@/lib/site";

export const metadata: Metadata = { title: "Qooduq: kurslar" };

const COURSES = [
  ...LEVEL_ROWS.map(({ name, lessons, topics, picture }) => ({
    badge: name,
    title: `${name} darajasi`,
    text: `Birinchi mavzular: ${topics.join(", ")}`,
    size: `${lessons} ta missiya`,
    price: "Bepul",
    picture,
    isIcon: false,
  })),
  {
    badge: "Mashqlar",
    title: "To'rt ko'nikma",
    text: "Reading, Listening, Writing va Speaking. Hammasi boshidan ochiq, yurak ketmaydi.",
    size: `${EXERCISE_COUNT} ta mashq`,
    price: "Bepul",
    picture: "/tg/headphones.webp",
    isIcon: true,
  },
  {
    badge: "IELTS",
    title: "Mock Exam",
    text: "Haqiqiy IELTS Academic tartibida: o'sha vaqt, tanaffus yo'q. Oxirida taxminiy ball olasiz.",
    size: "4 bo'lim",
    price: `${MOCK_FRIENDS} ta do'st yoki Premium`,
    picture: "/tg/exam.webp",
    isIcon: true,
  },
];

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-2xl font-heading font-bold text-gradient">Qooduq</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-semibold text-gray-700 hover:text-primary transition">Bosh sahifa</Link>
            <Link href="/courses" className="text-sm font-semibold text-primary">Kurslar</Link>
            <Link href="/pricing" className="text-sm font-semibold text-gray-700 hover:text-primary transition">Narxlar</Link>
            <Link href="/about" className="text-sm font-semibold text-gray-700 hover:text-primary transition">Biz haqimizda</Link>
          </div>
          <Link href="/login" className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-2xl hover:bg-primary-600 transition shadow-lg shadow-primary/25">
            <LogIn className="w-4 h-4" /> Kirish
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-12 gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-4 text-sm transition">
              <ArrowLeft className="w-4 h-4" /> Bosh sahifaga qaytish
            </Link>
            <h1 className="text-4xl sm:text-5xl font-heading font-extrabold mb-4">
              Barcha Kurslar 📚
            </h1>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto">
              {`${LEVEL_ROWS[0].name} dan ${LEVEL_ROWS[LEVEL_ROWS.length - 1].name} gacha ${MISSIONS} ta missiya, hammasi bepul. Telegram ichida ochiladi.`}
            </p>
          </div>
        </div>
      </section>

      <Reveal3D as="section" className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {COURSES.map((course) => (
            <div key={course.badge} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
              <div className="h-40 relative bg-[#e8efee] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={course.picture} alt="" loading="lazy" className={course.isIcon ? "h-32 w-32" : "h-full w-full object-cover"} />
                <span className="absolute top-3 left-3 px-3 py-1 bg-[#16323a]/85 text-white text-xs font-bold rounded-full">{course.badge}</span>
              </div>
              <div className="p-5 flex-1">
                <h2 className="text-base font-heading font-bold text-gray-900 mb-2">{course.title}</h2>
                <p className="text-sm text-gray-600 mb-4 leading-relaxed">{course.text}</p>
                <p className="flex items-center gap-1 text-xs text-gray-500">
                  <BookOpen className="w-3.5 h-3.5" /> {course.size}
                </p>
              </div>
              <div className="p-5 pt-0">
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-100">
                  <span className="font-heading font-bold text-gray-900 text-sm">{course.price}</span>
                  <a href={BOT} className="px-4 py-3 bg-[#0b7a80] text-white text-xs font-bold rounded-xl hover:bg-[#096a70] transition">
                    Boshlash
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal3D>
    </div>
  );
}
