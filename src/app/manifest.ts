import type { MetadataRoute } from "next";

// 휴대폰에서 "홈 화면에 추가"하면 앱처럼 열려요
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "사랑방",
    short_name: "사랑방",
    description: "팀원끼리 사랑 고민을 익명으로 나누는 2D 마을",
    start_url: "/",
    display: "standalone",
    background_color: "#A8D49A",
    theme_color: "#C8405E",
    lang: "ko",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
