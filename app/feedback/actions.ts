"use server";

import { cookies } from "next/headers";
import { getRetreat, saveFeedback } from "@/lib/retreatFeedback";

type State = { done: boolean; error?: string };

export async function sendFeedback(id: string, token: string, _state: State, form: FormData): Promise<State> {
  if (!/^[0-9a-f-]{36}$/.test(token) || !(await getRetreat(id))) return { done: false, error: "Анкета недоступна." };

  const jar = await cookies();
  const cookie = `retreat_${id}`;
  if (jar.has(cookie)) return { done: true };

  const score = form.get("score");
  if (typeof score !== "string" || !/^(10|[0-9])$/.test(score)) {
    return { done: false, error: "Выберите оценку от 0 до 10." };
  }

  const useful = String(form.get("useful") ?? "").trim().slice(0, 2000);
  if (!useful) return { done: false, error: "Расскажите, что вам понравилось в ретрите." };

  try {
    await saveFeedback(id, token, {
      score: Number(score),
      useful,
      improve: String(form.get("improve") ?? "").trim().slice(0, 2000),
    });
    jar.set(cookie, "1", { httpOnly: true, secure: true, sameSite: "lax", path: `/feedback/${id}`, maxAge: 60 * 60 * 24 * 365 });
    return { done: true };
  } catch {
    return { done: false, error: "Не удалось сохранить ответ. Попробуйте ещё раз." };
  }
}
