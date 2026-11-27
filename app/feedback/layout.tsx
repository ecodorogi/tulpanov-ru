import { Inter } from "next/font/google";
import theme from "../dev-new/page.module.css";
import s from "./feedback.module.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${theme.page} ${inter.variable} ${s.shell}`}>{children}</div>;
}
