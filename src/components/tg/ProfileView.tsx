import { ProgressBar } from "./ui";
import type { TgLesson, TgUser } from "./types";

export default function ProfileView({
  user,
  lessons,
}: {
  user: TgUser;
  lessons: TgLesson[];
}) {
  return (
    <div className="space-y-4">
      <section className="tg-card rounded-2xl p-6 text-center">
        <div className="gradient-primary mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h1 className="font-heading text-xl font-extrabold">{user.name}</h1>
        <p className="tg-hint mt-1 text-sm">
          {user.course}
        </p>
      </section>
      <section className="tg-card rounded-2xl p-5">
        <ProgressBar done={lessons.filter((l) => l.isCompleted).length} total={lessons.length} />
      </section>
    </div>
  );
}
