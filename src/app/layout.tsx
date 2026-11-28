import type { Metadata } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import "./globals.css";

// 한글 글리프는 subsets에 없어서 preload 없이 필요한 조각만 내려받아요.
const jua = Jua({ weight: "400", variable: "--font-jua", preload: false });
const gowun = Gowun_Dodum({ weight: "400", variable: "--font-gowun", preload: false });

export const metadata: Metadata = {
  title: "사랑방",
  description: "팀원끼리 사랑 고민을 익명으로 나누는 2D 마을",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} ${gowun.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
