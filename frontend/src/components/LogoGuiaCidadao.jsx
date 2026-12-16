/**
 * Logo vetorial monocromática do Guia Cidadão.
 * - variante="padrao": herda a cor escura do tema (currentColor)
 * - variante="branca": versão branca (#FFFFFF) para o modo de alto contraste
 */
export default function LogoGuiaCidadao({ size = 36, variante = "padrao", className = "" }) {
  const cor = variante === "branca" ? "#FFFFFF" : "currentColor";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`hc-logo shrink-0 flex-none ${className}`}
    >
      <rect x="2" y="2" width="32" height="32" rx="8" stroke={cor} strokeWidth="2" />
      <path d="M18 8.5V26.5" stroke={cor} strokeWidth="2" strokeLinecap="round" />
      <path d="M13 26.5H23" stroke={cor} strokeWidth="2" strokeLinecap="round" />
      <path d="M10.5 12.5H25.5" stroke={cor} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M10.5 12.5L7.75 18.5H13.25L10.5 12.5Z"
        fill={cor}
        stroke={cor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 12.5L22.75 18.5H28.25L25.5 12.5Z"
        fill={cor}
        stroke={cor}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="8.5" r="1.75" fill={cor} />
    </svg>
  );
}
