/**
 * Troque apenas esta variável para mudar toda a paleta de cores do site:
 * - "padrao" : Plano 1 (atual — Azul Cívico Cobalto #00288E + Verde Esmeralda #006C4A)
 * - "plano2" : Plano 2 (inspirado no anexo — Periwinkle, Rosa/Lilás Pastel e Marinho #222B45)
 */
export const PALETA_ATIVA = "plano2";

if (typeof document !== "undefined") {
  document.documentElement.dataset.paleta = PALETA_ATIVA;
}
