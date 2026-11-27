import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getRetreat, formatRetreatDate } from "@/lib/retreatFeedback";
import FeedbackForm from "./FeedbackForm";
import s from "../feedback.module.css";

export const metadata: Metadata = { title: "Обратная связь после ретрита", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const retreat = await getRetreat(id);
  if (!retreat) notFound();
  const answered = (await cookies()).has(`retreat_${id}`);

  return (
    <main className={s.page}>
      <p>Ретрит с Александром Тюльпановым</p>
      <h1>Обратная связь после ретрита</h1>
      <p><strong>{retreat.group}</strong> · {formatRetreatDate(retreat.date)}</p>
      {answered ? <p>Спасибо! Ваш ответ уже сохранён.</p> : (
        <>
          <p>Анкета займёт около двух минут. Укажите оценку, а комментарии оставьте по желанию. Имя и контакты не нужны. Ответы доступны в админке Александра.</p>
          <FeedbackForm id={id} token={randomUUID()} />
        </>
      )}
    </main>
  );
}
