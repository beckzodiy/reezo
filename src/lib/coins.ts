import { getRequestContext } from "@cloudflare/next-on-pages";

/** One change of a QCOIN balance. There is no coin without a record of where it came from. */
export interface CoinEvent {
  kind: "harvest" | "purchase" | "shield" | "username" | "duel" | "gift" | "invite" | "class";
  amount: number;
  /**
   * The kind of tree that was harvested, the item or the username that was bought, or the class that has won. Empty for a shield, a duel and a gift of the owner.
   * Of an invitation it is "friend" for the first friend, and "welcome" for whoever has come through one
   */
  detail: string;
  /** In milliseconds */
  createdAt: number;
}

const HISTORY_SIZE = 50;

function d1() {
  return getRequestContext().env.DB;
}

export async function getCoins(userId: string): Promise<number> {
  const row = await d1()
    .prepare("SELECT coalesce(sum(amount), 0) AS coins FROM coin_events WHERE userId = ?")
    .bind(userId)
    .first<{ coins: number }>();
  return row?.coins ?? 0;
}

/** The newest changes first */
export async function listCoinEvents(userId: string): Promise<CoinEvent[]> {
  const { results } = await d1()
    .prepare("SELECT kind, amount, detail, createdAt FROM coin_events WHERE userId = ? ORDER BY createdAt DESC LIMIT ?")
    .bind(userId, HISTORY_SIZE)
    .all<CoinEvent>();
  return results;
}
