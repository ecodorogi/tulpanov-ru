"use client";

import { useActionState, useState } from "react";
import { sendFeedback } from "../actions";
import s from "../feedback.module.css";

export default function FeedbackForm({ id, token }: { id: string; token: string }) {
  const [score, setScore] = useState<number | null>(null);
  const [useful, setUseful] = useState("");
  const [improve, setImprove] = useState("");
  const [state, action, pending] = useActionState(sendFeedback.bind(null, id, token), { done: false });
  if (state.done) return <p role="status" className={s.confirmation}>Спасибо! Ваш ответ сохранён.</p>;

  return (
    <form action={action} className={s.form}>
      <fieldset>
        <legend>Насколько вероятно, что вы порекомендуете меня как ретрит-тренера другой форум-группе?</legend>
        <div className={s.scale}>
          {Array.from({ length: 11 }, (_, n) => (
            <label key={n}>
              <input type="radio" name="score" value={n} required checked={score === n} onChange={() => setScore(n)} />
              <span>{n}</span>
            </label>
          ))}
        </div>
        <p className={s.ends}><span>0 - точно не порекомендую</span><span>10 - точно порекомендую</span></p>
      </fieldset>
      <label>Ваши отзывы по программе и содержательной части ретрита. Что вам понравилось? <span aria-hidden="true">*</span>
        <textarea name="useful" required rows={3} maxLength={2000} value={useful} onChange={(e) => setUseful(e.target.value)} />
      </label>
      <label>Ваши отзывы по программе содержательной части ретрита. Что можно было бы улучшить?
        <textarea name="improve" rows={3} maxLength={2000} value={improve} onChange={(e) => setImprove(e.target.value)} />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? "Сохраняю…" : "Отправить ответ"}</button>
    </form>
  );
}
