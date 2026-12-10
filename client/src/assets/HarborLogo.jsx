export default function HarborLogo({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#5B6EE1" />
      <rect x="2" y="2" width="32" height="32" rx="7.5" stroke="#FFFFFF" strokeOpacity="0.18" />
      <path
        d="M11.5 11V25M24.5 11V25M11.5 18H24.5"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18" r="3" fill="#F4B740" />
      <circle cx="11.5" cy="11" r="1.7" fill="#A5F3FC" />
      <circle cx="24.5" cy="25" r="1.7" fill="#6EE7B7" />
    </svg>
  );
}
