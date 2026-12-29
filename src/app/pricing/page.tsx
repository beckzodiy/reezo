import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, GraduationCap, LogIn } from "lucide-react";
import PricingCards3D from "@/components/three/PricingCards3D";
import { BOT, PLANS, PLANS_NOTE } from "@/lib/site";

export const metadata: Metadata = { title: "Qooduq: narxlar" };

export default function PricingPage() {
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
            <Link href="/courses" className="text-sm font-semibold text-gray-700 hover:text-primary transition">Kurslar</Link>
            <Link href="/pricing" className="text-sm font-semibold text-primary">Narxlar</Link>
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
              Narxlar va Rejalar 💰
            </h1>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto">
              Hamma darslar bepul va cheklovsiz. Premium esa kunlik bonusni 2 barobar qiladi va yopiq video darslarni ochadi.
            </p>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PricingCards3D plans={PLANS} link={BOT} />
          <p className="mx-auto mt-12 max-w-2xl text-center text-sm text-gray-500">{PLANS_NOTE}</p>
        </div>
      </section>
    </div>
  );
}
