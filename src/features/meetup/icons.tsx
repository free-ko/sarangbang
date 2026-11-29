export const CupIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#FFF1DC" />
    <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
    <path d="M8 3v3M12 3v3" />
  </svg>
);

interface ILockIconProps {
  size?: number;
}

export const LockIcon = ({ size = 40 }: ILockIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="10" width="14" height="10" rx="2" fill="#FFD27A" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

export const brokenHeartHtml = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-1 0) rotate(-8 12 12)"><path d="M12 6A5.5 5.5 0 0 0 2.5 12c2.5 4.5 9.5 9 9.5 9l-1.5-4 2-3-2-3z" fill="#B8B6C0" stroke="#2B2A33" stroke-width="1.4" stroke-linejoin="round"/></g><g transform="translate(1 0) rotate(8 12 12)"><path d="M12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9l-1.5-4 2-3-2-3z" fill="#B8B6C0" stroke="#2B2A33" stroke-width="1.4" stroke-linejoin="round"/></g></svg>`;

interface IBrokenHeartProps {
  size: number;
}

export const BrokenHeart = ({ size }: IBrokenHeartProps) => <span style={{ display: "inline-flex" }} dangerouslySetInnerHTML={{ __html: brokenHeartHtml(size) }} />;
