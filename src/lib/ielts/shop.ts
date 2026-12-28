// Whether something can be sold at all. Nobody should pay for what would be of no use

import { getRequestContext } from "@cloudflare/next-on-pages";
import { getUserById } from "../db";
import { canTakeMock } from "../mock";
import { getMockState } from "../mockStore";
import { MOST_FREEZES, type ExtraKind } from ".";

/** Why this can't be bought at the moment, or null */
export async function refuseExtra(userId: string, kind: ExtraKind): Promise<string | null> {
  const user = await getUserById(userId);
  if (!user || user.status !== "active") return "Hisob topilmadi";
  if (kind === "freeze") {
    const row = await getRequestContext()
      .env.DB.prepare("SELECT count(*) AS n FROM ielts_extras WHERE userId = ? AND kind = 'freeze' AND usedFor IS NULL AND isRefunded = 0")
      .bind(userId)
      .first<{ n: number }>();
    return row!.n >= MOST_FREEZES ? `Ko'pi bilan ${MOST_FREEZES} ta saqlanadi` : null;
  }
  const mock = await getMockState(user);
  if (canTakeMock(mock)) return "Mock exam siz uchun ochiq";
  if (mock.bannedUntil) return "Imtihon siz uchun vaqtincha yopiq";
  if (mock.attempt) return "Avval boshlangan imtihonni tugating";
  return mock.next ? null : "Hamma variantlarni topshirdingiz";
}
