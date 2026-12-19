/**
 * Official Pplus Design Atelier Vector Monogram (Architectural Roof + P+ DESIGN).
 */
export function PplusLogo({ className = 'w-10 h-10', showText = true }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} rounded-xl shrink-0`}
      aria-label="Pplus Design Atelier Logo"
    >
      <rect width="120" height="120" rx="18" fill="#0A0A0A" />
      <path
        d="M44 74V46H53C59.5 46 64 50.2 64 56C64 61.8 59.5 66 53 66H44M44 59H24L60 25L96 59H67"
        stroke="#F5F5F4"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M76 49V69"
        stroke="#F5F5F4"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {showText && (
        <text
          x="60"
          y="94"
          textAnchor="middle"
          fill="#F5F5F4"
          fontSize="13.5"
          fontWeight="600"
          letterSpacing="4.5"
          fontFamily='"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif'
        >
          DESIGN
        </text>
      )}
    </svg>
  );
}
