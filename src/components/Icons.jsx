const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

export const StepIcons = {
  camera: () => (
    <svg {...base}>
      <rect x="4" y="3" width="16" height="18" rx="4" />
      <circle cx="12" cy="10" r="3.2" />
      <path d="M9 17h6" />
    </svg>
  ),
  shield: () => (
    <svg {...base}>
      <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.500 7-10V6z" />
      <path d="M12 3v18" />
    </svg>
  ),
  sensor: () => (
    <svg {...base}>
      <rect x="6" y="3" width="12" height="9" rx="3" />
      <path d="M9 8h.01M15 8h.01" />
      <path d="M4 15c2.500 2 5 3 8 3s5.500-1 8-3M7 20c1.500.8 3 1 5 1s3.500-.2 5-1" />
    </svg>
  ),
  grid: () => (
    <svg {...base} strokeWidth="2.400">
      {[6, 12, 18].flatMap((x) => [5, 11, 17].map((y) => <path key={x + "-" + y} d={`M${x} ${y}h.01`} />))}
    </svg>
  ),
};

export const ChevronUp = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M1.500 8.500 6 3.500l4.500 5z" fill="currentColor" />
  </svg>
);

export const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <path d="M1.500 3.500 6 8.500l4.500-5z" fill="currentColor" />
  </svg>
);
