// What the widgets of the bot ask it, see widgets.ts

import { toUserId } from "./botApi";
import { setWidgetsWork } from "./widgets";
import { setReachable } from "./reach";
import { answerGuess, openWordle } from "./wordleStore";
import { answerQuiz } from "./wordQuizStore";

/** What Telegram sends when somebody taps something in a widget */
export interface WidgetQuery {
  id: string;
  from: { id: number };
  message_id?: number;
  data: string;
}

/** Returns the Bot API call with the answer. Only the widget that has asked gets it, and shows it by itself */
export async function onWidgetQuery({ id, from, message_id, data }: WidgetQuery): Promise<object> {
  const userId = toUserId(from.id);
  const [isNew] = await Promise.all([setWidgetsWork(userId), setReachable(userId)]);
  const place = { chat: from.id, message: message_id };
  if (data === "wordle") {
    // The game is a message of its own
    await openWordle(from.id);
    return reply(id, {});
  }
  return reply(id, (await answerQuiz(place, data, isNew)) ?? (await answerGuess(place, data)));
}

const reply = (id: string, result: object | null) => ({ method: "answerWidgetQuery", widget_query_id: id, ...(result && { data: JSON.stringify(result) }) });
