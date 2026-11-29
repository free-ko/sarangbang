import type { Metadata, Viewport } from "next";
import { Gowun_Dodum, Jua } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";

const APP_NAME = "사랑방";
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID;

// [라이브러리]: next/font의 subsets에는 한글 글리프가 없어서, preload 없이 필요한 조각만 내려받아요.
const jua = Jua({ weight: "400", variable: "--font-jua", preload: false });
const gowun = Gowun_Dodum({ weight: "400", variable: "--font-gowun", preload: false });

export const metadata: Metadata = {
  title: APP_NAME,
  description: "팀원끼리 사랑 고민을 익명으로 나누는 2D 마을",
  applicationName: APP_NAME,
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
  openGraph: { title: APP_NAME, description: "이름 없이 사랑 고민을 나누는 작은 마을이에요", locale: "ko_KR", type: "website" },
  // [정책]: 팀 링크로만 나누는 서비스라 검색 엔진에는 올리지 않아요.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#C8405E",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} ${gowun.variable} h-full antialiased`}>
      <body>{children}</body>
      {GA_MEASUREMENT_ID && <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />}
    </html>
  );
}
