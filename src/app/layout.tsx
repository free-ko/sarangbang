import type { Metadata, Viewport } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";

// 한글 글리프는 subsets에 없어서 preload 없이 필요한 조각만 내려받아요.
const jua = Jua({ weight: "400", variable: "--font-jua", preload: false });
const gowun = Gowun_Dodum({ weight: "400", variable: "--font-gowun", preload: false });

export const metadata: Metadata = {
  title: "사랑방",
  description: "팀원끼리 사랑 고민을 익명으로 나누는 2D 마을",
  applicationName: "사랑방",
  appleWebApp: { capable: true, title: "사랑방", statusBarStyle: "default" },
  openGraph: { title: "사랑방", description: "이름 없이 사랑 고민을 나누는 작은 마을이에요", locale: "ko_KR", type: "website" },
  // 팀 링크로만 나누는 서비스라 검색 엔진에는 올리지 않아요
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#C8405E",
};

/** Google Analytics(GA4) 측정 ID (G-로 시작). 환경 변수가 없으면 GA 스크립트를 넣지 않아요 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} ${gowun.variable} h-full antialiased`}>
      <body>{children}</body>
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
