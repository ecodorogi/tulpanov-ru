"use client";

import { useFormStatus } from "react-dom";
import s from "../../feedback/feedback.module.css";

function DeleteButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>{pending ? "Удаляем…" : label}</button>;
}

export default function DeleteForm({ action, label, prompt }: {
  action: () => Promise<void>;
  label: string;
  prompt: string;
}) {
  return (
    <form className={s.deleteForm} action={action} onSubmit={event => {
      if (!window.confirm(prompt)) event.preventDefault();
    }}>
      <DeleteButton label={label} />
    </form>
  );
}
