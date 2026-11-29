"use client";

interface IPromiseBarProps {
  text: string;
}

export function PromiseBar({ text }: IPromiseBarProps) {
  return (
    <div className="promise-bar" role="status">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD27A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
        <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
        <path d="M8 3v3M12 3v3" />
      </svg>
      <span>{text}</span>
    </div>
  );
}
