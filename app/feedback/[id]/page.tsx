import type { Metadata } from "next";
import Image from "next/image";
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
    <main className={`${s.page} ${s.survey}`}>
      <header className={s.surveyHeader}>
        <Image src="/logo/logo-hybrid.png" alt="Александр Тюльпанов" width={986} height={500} sizes="132px" className={s.logo} />
        <h1>Обратная связь после <span>ретрита</span></h1>
        <p className={s.retreatMeta}><strong>{retreat.group}</strong> · <time dateTime={retreat.date}>{formatRetreatDate(retreat.date)}</time></p>
      </header>
      {answered ? <p className={s.confirmation}>Спасибо! Ваш ответ уже сохранён.</p> : (
        <>
          <p className={s.intro}>Анкета займёт около двух минут. Укажите оценку, а комментарии оставьте по желанию. Имя и контакты не нужны. Ответы доступны в админке Александра.</p>
          <FeedbackForm id={id} token={randomUUID()} />
        </>
      )}
    </main>
  );
}
