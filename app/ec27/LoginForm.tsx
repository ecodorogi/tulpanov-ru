"use client";

import Image from "next/image";
import { useActionState } from "react";
import { login } from "./actions";
import s from "./admin.module.css";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className={s.login}>
      <section className={s.panel} aria-labelledby="admin-login-title">
        <a href="/" aria-label="На сайт">
          <Image src="/logo/logo-hybrid.png" alt="Александр Тюльпанов" width={986} height={500} sizes="140px" className={s.logo} />
        </a>
        <h1 id="admin-login-title">Вход в админку</h1>
        <form action={action} className={s.loginForm}>
          <label>Логин<input name="login" autoComplete="username" required /></label>
          <label>Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p role="alert">{error}</p>}
          <button disabled={pending}>{pending ? "Проверяю…" : "Войти"}</button>
        </form>
      </section>
    </main>
  );
}
