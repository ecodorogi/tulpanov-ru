import { isAdmin } from "@/lib/adminAuth";
import { formatRetreatDate, listRetreats, readFeedback } from "@/lib/retreatFeedback";
import CopyLink from "../forum/CopyLink";
import DeleteForm from "./DeleteForm";
import { createFeedbackLink, removeFeedback, removeRetreat } from "./actions";
import s from "../../feedback/feedback.module.css";

export default async function FeedbackAdmin({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  if (!(await isAdmin())) return null;
  const { created, error } = await searchParams;
  const retreats = await Promise.all((await listRetreats()).map(async (retreat) => ({
    ...retreat,
    answers: await readFeedback(retreat.id),
  })));

  return (
    <main className={s.page}>
      <h1>Обратная связь после ретритов</h1>
      <form action={createFeedbackLink} className={s.form}>
        <label>Название группы<input name="group" required maxLength={120} /></label>
        <label>Дата ретрита<input name="date" type="date" required /></label>
        {error && <p role="alert">Укажите название группы и дату ретрита.</p>}
        <button>Создать ссылку</button>
      </form>

      <section className={s.results} aria-label="Анкеты и ответы">
        {retreats.length === 0 && <p>Создайте первую анкету, чтобы получить ссылку для группы.</p>}
        {retreats.map(({ id, group, date, answers }) => {
          const link = `https://tulpanov.ru/feedback/${id}`;
          const n = answers.length;
          const nps = n ? Math.round(100 * (answers.filter(a => a.score >= 9).length - answers.filter(a => a.score <= 6).length) / n) : null;
          const message = `Спасибо за наш ретрит! Прошу вас заполнить конфиденциальную анкету обратной связи. Это около двух минут: одна оценка и два комментария по желанию. Ваши ответы помогут мне сделать будущие ретриты лучше. ❤️\n${link}`;
          return (
            <details key={id} id={id} open={id === created}>
              <summary>{group} · {formatRetreatDate(date)} · {`Ответы: ${n}`}{nps !== null && ` · NPS ${nps}`}</summary>
              <p><a href={link} target="_blank" rel="noreferrer">Открыть анкету ↗</a></p>
              <CopyLink url={link} label="Копировать ссылку" />
              <div className={s.resultsMessage}>
                <p>Сообщение для группы</p>
                <textarea aria-label="Сообщение для группы" value={message} readOnly rows={4} />
                <CopyLink url={message} label="Копировать сообщение" />
              </div>
              {answers.map((answer) => (
                <article key={answer.answerId}>
                  <strong>{answer.score} из 10</strong>
                  {answer.useful && <p><strong>Что было полезным</strong><br />{answer.useful}</p>}
                  {answer.improve && <p><strong>Что стоит изменить</strong><br />{answer.improve}</p>}
                  <DeleteForm action={removeFeedback.bind(null, id, answer.answerId)} label="Удалить ответ" prompt="Удалить этот ответ?" />
                </article>
              ))}
              <DeleteForm action={removeRetreat.bind(null, id)} label="Удалить анкету" prompt="Удалить анкету и все её ответы? Ссылка перестанет работать." />
            </details>
          );
        })}
      </section>
    </main>
  );
}
