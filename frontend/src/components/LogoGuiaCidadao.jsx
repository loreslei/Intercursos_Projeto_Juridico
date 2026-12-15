/**
 * Logo vetorial monocromática do Guia Cidadão.
 * Utiliza exclusivamente `currentColor` em grade inteira 36x36 para máxima nitidez.
 */
export default function LogoGuiaCidadao({ size = 36, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 flex-none ${className}`}
    >
      <rect x="2" y="2" width="32" height="32" rx="8" stroke="currentColor" strokeWidth="2" />
      <path d="M18 8.5V26.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 26.5H23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M10.5 12.5H25.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M10.5 12.5L7.75 18.5H13.25L10.5 12.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 12.5L22.75 18.5H28.25L25.5 12.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="8.5" r="1.75" fill="currentColor" />
    </svg>
  );
}
