import { ImageResponse } from "next/og";

// 아이폰 홈 화면에 추가할 때 쓰는 아이콘 (180 × 180)
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FFF8EE" }}>
        <svg width="132" height="132" viewBox="0 0 24 24">
          <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="#E8607A" stroke="#2B2A33" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
