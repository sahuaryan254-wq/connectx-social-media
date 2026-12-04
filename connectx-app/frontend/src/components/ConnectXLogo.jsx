export default function ConnectXLogo({ size = 38, showText = true }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-md"
      >
        <defs>
          <linearGradient id="cxLogoGrad" x1="4" y1="44" x2="44" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="35%" stopColor="#F43F5E" />
            <stop offset="70%" stopColor="#D946EF" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#cxLogoGrad)" />
        <rect x="7" y="7" width="34" height="34" rx="9.5" stroke="white" strokeWidth="2.4" strokeOpacity="0.92" />
        <path
          d="M16.5 16.5L31.5 31.5M31.5 16.5L16.5 31.5"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="34.5" cy="13.5" r="2.1" fill="white" />
      </svg>
      {showText && (
        <span className="text-xl font-extrabold tracking-tight">
          Connect
          <span className="bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-400 bg-clip-text text-transparent">
            X
          </span>
        </span>
      )}
    </div>
  );
}
