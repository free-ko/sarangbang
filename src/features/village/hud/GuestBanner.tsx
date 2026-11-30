"use client";

interface IGuestBannerProps {
  onLogin: () => void;
}

export function GuestBanner({ onLogin }: IGuestBannerProps) {
  return (
    <div className="confirm guest-bar" role="note">
      <span>구경 중이에요. 로그인하면 고민 편지 · 채팅 · 고백 · 소원 걸기를 할 수 있어요.</span>
      <button type="button" className="btn small primary" onClick={onLogin}>
        구글로 들어가기
      </button>
    </div>
  );
}
