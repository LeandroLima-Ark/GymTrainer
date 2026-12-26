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

export function HomeIcon() {
  return <svg {...iconProps}><path d="M3 10 12 3l9 7v10H15v-6H9v6H3z"/></svg>;
}

export function ProfileIcon() {
  return <svg {...iconProps}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg>;
}
