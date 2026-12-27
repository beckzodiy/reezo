// The AI models that run at Cloudflare, where the site and its database are too, so what they read goes nowhere else.
// Cloudflare doesn't keep it and doesn't train models with it. Every account has 10,000 "neurons" a day for nothing.

import { getRequestContext } from "@cloudflare/next-on-pages";

export interface Ai {
  run(model: string, input: unknown): Promise<unknown>;
}

export const getAi = (): Ai => getRequestContext().env.AI;

const READER = "@cf/google/gemma-4-26b-a4b-it";

/** Lets the model read something, and answer in the form of a JSON schema. Throws if it does not */
export async function askReader<T>(
  ai: Ai,
  { rules, material, schema, longest, temperature }: { rules: string; material: object; schema: object; /** In tokens */ longest: number; temperature: number }
): Promise<T> {
  const answer = (await ai.run(READER, {
    messages: [
      { role: "system", content: rules },
      { role: "user", content: JSON.stringify(material) },
    ],
    response_format: { type: "json_schema", json_schema: { name: "answer", schema, strict: true } },
    max_tokens: longest,
    temperature,
    // Measured with the exams: thinking takes ten times as long, and the answers are no better
    chat_template_kwargs: { enable_thinking: false },
  })) as { choices?: { message?: { content?: string } }[] };
  return JSON.parse(answer.choices?.[0]?.message?.content ?? "") as T;
}
