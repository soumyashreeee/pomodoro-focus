interface IconProps {
  className?: string;
}

export function DoorMark({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M4 46 C6 28 14 16 24 15 C34 14 42 26 44 46 Z" fill="currentColor" />
      <circle cx="24" cy="33" r="8" fill="#f6efe2" stroke="#2a2118" strokeWidth="1.6" />
      <circle cx="24" cy="33" r="5.4" fill="#2f6b45" stroke="#2a2118" strokeWidth="1.4" />
      <circle cx="26.4" cy="33.4" r="1" fill="#e0b15a" />
    </svg>
  );
}

export function FireIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 3c2 5-2 7-2 11 0 2 1 3 1 5-4-2-7-6-7-10 4 1 5 4 5 4C10 8 12 4 16 3z"
        fill="currentColor"
      />
      <path d="M16 14c3 3 5 5 5 9a5 5 0 0 1-10 0c0-3 2-4 3-6 0 2 1 3 2 3 0-3-1-4 0-6z" fill="currentColor" />
    </svg>
  );
}

export function RainIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 16h14a5 5 0 0 0 .4-10 7 7 0 0 0-13.2 2A4.5 4.5 0 0 0 8 16z" fill="currentColor" />
      <path d="M11 19l-2 6M16 19l-2 6M21 19l-2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MugIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M7 10h14v8a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6V10z" fill="currentColor" />
      <path d="M21 13h3a3 3 0 0 1 0 6h-3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M11 6c.4 1.4-.4 2-.4 2M16 5c.4 1.6-.4 2.2-.4 2.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function GearIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M16 4v3M16 25v3M4 16h3M25 16h3M7.5 7.5l2.2 2.2M22.3 22.3l2.2 2.2M24.5 7.5l-2.2 2.2M9.7 22.3l-2.2 2.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
