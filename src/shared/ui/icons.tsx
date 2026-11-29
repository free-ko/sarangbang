const HEART_PATH = "M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z";

interface IHeartIconProps {
  size: number;
  strokeWidth?: number;
  className?: string;
}

export function HeartIcon({ size, strokeWidth = 1.8, className }: IHeartIconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={HEART_PATH} fill="#E8607A" stroke="#2B2A33" strokeWidth={strokeWidth} />
    </svg>
  );
}

export function XIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export const heartHtml = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="#E8607A" stroke="#2B2A33" stroke-width="1.8"/></svg>`;
