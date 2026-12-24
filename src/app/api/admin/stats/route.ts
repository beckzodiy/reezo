import { NextResponse } from "next/server";
import { getSchoolNumbers, withAdmin } from "@/lib/admin";
import { getLastSync, listUsers } from "@/lib/db";
import { fetchYouTubeLessons, YOUTUBE_CHANNEL_URL } from "@/lib/youtube";

export const runtime = "edge";

/** The numbers of the whole school */
export const GET = () =>
  withAdmin(async () => {
    const [numbers, users, lessons] = await Promise.all([getSchoolNumbers(), listUsers(), fetchYouTubeLessons(false)]);
    const students = users.filter((u) => u.role === "student");
    return NextResponse.json({
      ...numbers,
      totalStudents: students.length,
      activeStudents: students.filter((u) => u.status === "active").length,
      totalLessons: lessons.length,
      lastSync: (await getLastSync()) || "Hozircha yo'q",
      videoSource: YOUTUBE_CHANNEL_URL,
    });
  });
