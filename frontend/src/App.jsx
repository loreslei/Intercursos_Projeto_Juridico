import { useEffect, useRef, useState } from "react";
import BarraAcessibilidade from "./components/BarraAcessibilidade";
import Home from "./components/Home";
import Triador from "./components/Triador";
import Resultado from "./components/Resultado";
import { PALETA_ATIVA } from "./paleta";

if (typeof document !== "undefined") {
  document.documentElement.dataset.paleta = PALETA_ATIVA;
}

/** Navegação por estado: "home" → "triagem" → "resultado". */
export default function App() {
  const [tela, setTela] = useState("home");
  const [resultado, setResultado] = useState(null);
  const conteudoRef = useRef(null); // conteúdo lido pelo botão de voz

  useEffect(() => {
    document.documentElement.dataset.paleta = PALETA_ATIVA;
  }, []);

  const irPara = (t) => { setTela(t); window.scrollTo(0, 0); };
  const largura = tela === "home" ? "max-w-5xl py-section" : "max-w-3xl py-gutter-xl";

  return (
    <div className="min-h-screen flex flex-col">
      <BarraAcessibilidade conteudoRef={conteudoRef} onInicio={() => irPara("home")} />
      <main ref={conteudoRef} className={`flex-1 w-full mx-auto px-gutter-lg ${largura}`}>
        {tela === "home" && <Home onIniciar={() => irPara("triagem")} />}
        {tela === "triagem" && (
          <Triador onVoltar={() => irPara("home")} onResultado={(r) => { setResultado(r); irPara("resultado"); }} />
        )}
        {tela === "resultado" && resultado && (
          <Resultado resultado={resultado} onReiniciar={() => { setResultado(null); irPara("triagem"); }} />
        )}
      </main>
      <footer className="border-t border-light-outline-variant py-gutter-lg px-gutter-lg">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md font-body text-body-sm text-light-on-surface-variant hc-muted">
          <span>Guia Cidadão — Tecnologia Cívica e Acesso à Justiça</span>
          <span>Gratuito e sem necessidade de cadastro</span>
        </div>
      </footer>
    </div>
  );
}
