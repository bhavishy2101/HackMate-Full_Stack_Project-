export default function Logo({ className = 'w-8 h-8', inverted = false }) {
  const bg = inverted ? '#312E81' : '#FFFFFF';
  const fg = inverted ? '#FFFFFF' : '#312E81';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill={bg} />
      <path
        d="M18 18V46M46 18V46M18 32H30L34 26L38 38L42 32H46"
        stroke={fg}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18" r="3.5" fill={fg} />
      <circle cx="46" cy="46" r="3.5" fill={fg} />
    </svg>
  );
}
