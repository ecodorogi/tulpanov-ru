import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { ADMIN_PATH, isAdmin } from "@/lib/adminAuth";
import { logout } from "./actions";
import LoginForm from "./LoginForm";
import s from "../f/forum.module.css";
import theme from "../dev-new/page.module.css";
import admin from "./admin.module.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Админка",
  robots: { index: false, follow: false },
};

// Без входа любая страница админки показывает только форму входа.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authenticated = await isAdmin();

  return (
    <div className={`${theme.page} ${inter.variable} ${admin.shell}`} data-admin>
      {authenticated ? <>
        <header className={admin.header}>
          <nav className={s.adminNav} aria-label="Админка">
        <Link href={ADMIN_PATH}>Админка</Link>
        <Link href={`${ADMIN_PATH}/forum`}>Опросы форумов</Link>
        <Link href={`${ADMIN_PATH}/feedback`}>Обратная связь</Link>
        <a href="/" target="_blank" rel="noreferrer">Сайт ↗</a>
        <form action={logout}>
          <button className={s.small}>Выйти</button>
        </form>
          </nav>
        </header>
        {children}
      </> : <LoginForm />}
    </div>
  );
}
