import { useEffect, useState } from "react";
import { Contrast, Volume2, VolumeX } from "lucide-react";
import LogoGuiaCidadao from "./LogoGuiaCidadao";

const MIN = 85;
const MAX = 150;
const PASSO = 10;

/** Cabeçalho persistente: marca monocromática + controles de acessibilidade. */
export default function BarraAcessibilidade({ conteudoRef, onInicio }) {
  const [fonte, setFonte] = useState(() => {
    const salvo = Number(localStorage.getItem("fonte"));
    return salvo >= MIN && salvo <= MAX ? salvo : 100;
  });
  const [contraste, setContraste] = useState(() => localStorage.getItem("contraste") === "1");
  const [lendo, setLendo] = useState(false);
  const suportaVoz = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    document.documentElement.style.setProperty("font-size", `${fonte}%`, "important");
    localStorage.setItem("fonte", String(fonte));
  }, [fonte]);

  useEffect(() => {
    document.documentElement.classList.toggle("hc-mode", contraste);
    localStorage.setItem("contraste", contraste ? "1" : "0");
  }, [contraste]);

  useEffect(() => () => suportaVoz && window.speechSynthesis.cancel(), [suportaVoz]);

  const alternarLeitura = () => {
    if (!suportaVoz) return;
    const synth = window.speechSynthesis;
    if (lendo) {
      synth.cancel();
      setLendo(false);
      return;
    }
    const fala = new SpeechSynthesisUtterance(conteudoRef.current?.innerText || "");
    fala.lang = "pt-BR";
    fala.onend = fala.onerror = () => setLendo(false);
    synth.cancel();
    synth.speak(fala);
    setLendo(true);
  };

  const btnFonte =
    "foco px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
  const pill =
    "hc-card foco inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors duration-state-change cursor-pointer aria-pressed:border-light-primary aria-pressed:bg-light-surface-container-low";

  return (
    <header className="hc-surface sticky top-0 z-30 bg-light-surface-container-lowest border-b-[1.5px] border-light-outline-variant">
      <div className="max-w-5xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <button type="button" onClick={onInicio} className="foco flex items-center gap-gutter-sm rounded text-left cursor-pointer">
          <LogoGuiaCidadao
            size={36}
            variante={contraste ? "branca" : "padrao"}
            className={contraste ? "text-white" : "text-light-on-surface"}
          />
          <span className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface leading-tight">Guia Cidadão</span>
            <span className="font-body text-body-sm text-light-on-surface-variant hc-muted leading-tight">Triador Pré-Processual</span>
          </span>
        </button>

        <nav aria-label="Controles de acessibilidade" className="flex flex-wrap items-center gap-gutter-sm">
          <div className="flex items-center border border-light-outline-variant rounded overflow-hidden hc-card">
            <button
              type="button"
              className={btnFonte}
              disabled={fonte <= MIN}
              onClick={() => setFonte((f) => Math.max(MIN, f - PASSO))}
              aria-label="Diminuir tamanho da fonte"
            >
              A-
            </button>
            <button
              type="button"
              className={`${btnFonte} border-x border-light-outline-variant`}
              onClick={() => setFonte(100)}
              aria-label="Restaurar tamanho padrão da fonte"
            >
              Resetar
            </button>
            <button
              type="button"
              className={btnFonte}
              disabled={fonte >= MAX}
              onClick={() => setFonte((f) => Math.min(MAX, f + PASSO))}
              aria-label="Aumentar tamanho da fonte"
            >
              A+
            </button>
          </div>
          <button type="button" className={pill} onClick={() => setContraste((c) => !c)} aria-pressed={contraste}>
            <Contrast size={16} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0" aria-hidden="true" /> Alto contraste
          </button>
          {suportaVoz && (
            <button type="button" className={pill} onClick={alternarLeitura} aria-pressed={lendo}>
              {lendo ? (
                <VolumeX size={16} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 size={16} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0" aria-hidden="true" />
              )}
              {lendo ? "Parar leitura" : "Ouvir página"}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
