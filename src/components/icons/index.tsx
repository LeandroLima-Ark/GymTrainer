const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function CalendarIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 3v4m10-4v4M3 10h18m-14 4h2m3 0h2" />
    </svg>
  );
}

export function DumbbellIcon() {
  return (
    <svg {...iconProps}>
      <g transform="rotate(-35 12 12)">
        <rect x="4" y="6" width="4" height="12" rx="1.5" />
        <rect x="16" y="6" width="4" height="12" rx="1.5" />
        <path d="M8 12h8M2 10v4m20-4v4" />
      </g>
    </svg>
  );
}

export function PulseIcon() {
  return <svg {...iconProps}><path d="M2 12h5l3-9 4 18 3-9h5" /></svg>;
}

export function HomeIcon() {
  return <svg {...iconProps}><path d="M3 10 12 3l9 7v10H15v-6H9v6H3z"/></svg>;
}

export function ProfileIcon() {
  return <svg {...iconProps}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>;
}

export function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.91 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-10l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
    </svg>
  );
}
