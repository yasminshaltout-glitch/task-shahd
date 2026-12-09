// Simple inline illustrations that stand in for the product photography
// (the Figma file's image assets weren't downloadable). Each one is keyed by
// `product.art` in the JSON and can be tinted per variant.

const STROKE = "#d5d8e2";
const LENS = "#16161f";

const ART = {
  cam: (t) => (
    <>
      <rect x="22" y="70" width="56" height="8" rx="4" fill="#e9ebf2" />
      <rect x="24" y="26" width="52" height="46" rx="14" fill={t} stroke={STROKE} />
      <circle cx="50" cy="48" r="15" fill={LENS} />
      <circle cx="50" cy="48" r="7" fill="#2f4fb8" />
      <circle cx="46" cy="44" r="2" fill="#fff" opacity=".8" />
    </>
  ),
  pan: (t) => (
    <>
      <ellipse cx="50" cy="82" rx="26" ry="6" fill="#e9ebf2" />
      <rect x="30" y="58" width="40" height="22" rx="8" fill={t} stroke={STROKE} />
      <rect x="28" y="18" width="44" height="44" rx="16" fill={t} stroke={STROKE} />
      <circle cx="50" cy="40" r="13" fill={LENS} />
      <circle cx="50" cy="40" r="6" fill="#2f4fb8" />
    </>
  ),
  floodlight: (t) => (
    <>
      <rect x="10" y="22" width="30" height="30" rx="8" fill={t} stroke={STROKE} />
      <rect x="60" y="22" width="30" height="30" rx="8" fill={t} stroke={STROKE} />
      <rect x="14" y="26" width="22" height="22" rx="6" fill="#fffbe0" stroke="#f1e7a3" />
      <rect x="64" y="26" width="22" height="22" rx="6" fill="#fffbe0" stroke="#f1e7a3" />
      <rect x="30" y="50" width="40" height="30" rx="12" fill={t} stroke={STROKE} />
      <circle cx="50" cy="65" r="10" fill={LENS} />
      <circle cx="50" cy="65" r="4" fill="#2f4fb8" />
    </>
  ),
  doorbell: () => (
    <>
      <rect x="58" y="26" width="26" height="54" rx="8" fill="#2a2a34" />
      <rect x="30" y="10" width="32" height="76" rx="10" fill="#121218" />
      <circle cx="46" cy="28" r="8" fill="#2c2c38" stroke="#4a4a5a" />
      <circle cx="46" cy="28" r="3" fill="#3d6bff" />
      <circle cx="46" cy="66" r="9" fill="none" stroke="#3d8bff" strokeWidth="3" />
      <circle cx="46" cy="66" r="4" fill="#1b1b24" />
    </>
  ),
  battery: (t) => (
    <>
      <rect x="22" y="24" width="56" height="52" rx="14" fill={t} stroke={STROKE} />
      <path d="M22 52h56v10a14 14 0 0 1-14 14H36a14 14 0 0 1-14-14z" fill="#16161f" />
      <circle cx="50" cy="42" r="12" fill={LENS} stroke="#3a3a48" strokeWidth="2" />
      <circle cx="50" cy="42" r="5" fill="#2f4fb8" />
    </>
  ),
  sensor: () => (
    <>
      <rect x="28" y="26" width="44" height="48" rx="12" fill="#fff" stroke={STROKE} />
      <circle cx="50" cy="44" r="9" fill="#f1f2f7" stroke={STROKE} />
      <circle cx="50" cy="44" r="3" fill="#b8bdd0" />
      <rect x="40" y="60" width="20" height="4" rx="2" fill="#e3e5ee" />
    </>
  ),
  hub: () => (
    <>
      <path d="M30 40 22 22M70 40 78 22" stroke="#c4c8d6" strokeWidth="3" strokeLinecap="round" />
      <rect x="16" y="38" width="68" height="28" rx="10" fill="#fff" stroke={STROKE} />
      <circle cx="30" cy="52" r="3" fill="#2fbf71" />
      <rect x="40" y="50" width="30" height="4" rx="2" fill="#e3e5ee" />
    </>
  ),
  sd: () => (
    <>
      <path d="M30 18h30l12 12v48a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z" fill="#16161f" />
      <rect x="34" y="24" width="4" height="10" rx="1" fill="#c9a24a" />
      <rect x="42" y="24" width="4" height="10" rx="1" fill="#c9a24a" />
      <rect x="50" y="24" width="4" height="10" rx="1" fill="#c9a24a" />
      <text x="49" y="66" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e8e8f0">
        256GB
      </text>
    </>
  ),
  plan: () => (
    <>
      <path d="M50 16 78 26v22c0 17-12 29-28 36C34 77 22 65 22 48V26z" fill="#e7ecff" stroke="#4b2edc" strokeWidth="3" />
      <path d="M36 46l10 10 18-20" fill="none" stroke="#4b2edc" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  truck: () => (
    <>
      <path d="M14 30h40v34H14zM54 40h20l12 14v10H54z" fill="none" stroke="#12a36b" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="30" cy="68" r="7" fill="#fff" stroke="#12a36b" strokeWidth="4" />
      <circle cx="72" cy="68" r="7" fill="#fff" stroke="#12a36b" strokeWidth="4" />
      <path d="M4 40h10M2 50h12" stroke="#12a36b" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
};

export default function ProductArt({ art, tint = "#ffffff", size = 80, className = "" }) {
  const draw = ART[art] ?? ART.cam;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      {draw(tint)}
    </svg>
  );
}
