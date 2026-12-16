import { useEffect, useState } from "react";
import { Check, HeartPulse, Home, Leaf, Loader2, Scale, ShoppingBag, Users } from "lucide-react";
import { buscarCategorias, enviarTriagem } from "../api";

const ICONES = {
  "shopping-cart": ShoppingBag,
  users: Users,
  "heart-pulse": HeartPulse,
  leaf: Leaf,
  home: Home,
  scale: Scale,
};

// Etapa 2: perguntas. "chave" é o campo enviado ao backend; "sim"/"nao" são os rótulos das opções.
const PERGUNTAS = [
  { chave: "envolve_empresa", texto: "O problema envolve abuso de empresa ou loja?", sim: "Sim", nao: "Não" },
  { chave: "pode_pagar_advogado", texto: "Você pode pagar por um advogado particular?", sim: "Sim", nao: "Não posso pagar" },
  { chave: "risco_imediato", texto: "Há risco imediato à saúde ou à vida?", sim: "Sim, é urgente", nao: "Não há risco imediato" },
  { chave: "afeta_coletivo", texto: "O problema afeta várias pessoas da comunidade ou apenas você?", sim: "Várias pessoas", nao: "Apenas eu / minha família" },
];

/** Indicador circular uniforme em pixels inteiros (24x24) para nitidez máxima. */
function IndicadorRadio({ ativo }) {
  return (
    <span
      aria-hidden="true"
      className={`w-[24px] h-[24px] min-w-[24px] min-h-[24px] aspect-square shrink-0 flex-none rounded-full inline-flex items-center justify-center transition-colors duration-state-change ${
        ativo
          ? "hc-primary-btn indicador-ativo border-0 text-white"
          : "border-[1.5px] border-light-outline-variant bg-light-surface-container-lowest"
      }`}
    >
      {ativo && <Check size={14} strokeWidth={2.75} absoluteStrokeWidth />}
    </span>
  );
}

/** Skeleton estilo YouTube exibido enquanto os temas da Etapa 1 carregam. */
function SkeletonEtapa1() {
  const linhas = [
    ["w-56", "w-80"],
    ["w-44", "w-72"],
    ["w-52", "w-64"],
    ["w-64", "w-80"],
    ["w-60", "w-72"],
  ];

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Carregando temas do problema"
      className="flex flex-col gap-gutter-lg"
    >
      <span className="sr-only">Carregando temas do problema…</span>

      <div className="flex flex-col gap-gutter-sm">
        <div className="skeleton-shimmer h-8 w-3/4 max-w-md rounded-sm" />
        <div className="skeleton-shimmer h-5 w-full max-w-lg rounded-sm" />
      </div>

      <div className="grid grid-cols-1 gap-gutter-md" aria-hidden="true">
        {linhas.map(([largTitulo, largDesc], idx) => (
          <div
            key={idx}
            className="cartao p-gutter-lg flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md min-w-0 flex-1">
              <div className="skeleton-shimmer w-[44px] h-[44px] rounded-sm shrink-0 flex-none" />
              <div className="flex flex-col gap-2 min-w-0 flex-1">
                <div className={`skeleton-shimmer h-5 ${largTitulo} max-w-full rounded-sm`} />
                <div className={`skeleton-shimmer h-4 ${largDesc} max-w-full rounded-sm`} />
              </div>
            </div>
            <div className="skeleton-shimmer w-[24px] h-[24px] rounded-full shrink-0 flex-none" />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant"
      >
        <div className="skeleton-shimmer h-12 w-40 rounded-full" />
        <div className="skeleton-shimmer h-12 w-56 rounded-full" />
      </div>
    </section>
  );
}

export default function Triador({ onResultado, onVoltar }) {
  const [etapa, setEtapa] = useState(1); // 1 = tema; 2 = perfil e urgência
  const [categorias, setCategorias] = useState([]);
  const [categoria, setCategoria] = useState(null);
  const [respostas, setRespostas] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    buscarCategorias()
      .then(setCategorias)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  const completo = PERGUNTAS.every((p) => typeof respostas[p.chave] === "boolean");

  const enviar = async () => {
    setEnviando(true);
    setErro("");
    try {
      onResultado(await enviarTriagem({ categoria, ...respostas }));
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  };

  const nomeEtapa = etapa === 1 ? "Tema do problema" : "Perfil e urgência";
  const classeCardOpcao = (ativo) =>
    `foco hc-card text-left rounded border transition-colors duration-state-change cursor-pointer ${
      ativo
        ? "hc-selected border-light-primary bg-light-surface-container-low"
        : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary"
    }`;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section aria-label="Progresso da triagem" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-md">
          <span className="font-label text-label-md text-light-primary hc-accent-text">
            Etapa {etapa} de 2 · {nomeEtapa}
          </span>
        </div>
        <div
          className="w-full h-2 bg-light-surface-container-high rounded-full overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={etapa * 50}
        >
          <div
            className="hc-accent-bg barra-progresso-ativa h-full transition-all duration-surface-enter"
            style={{ width: `${etapa * 50}%` }}
          />
        </div>
      </section>

      {erro && (
        <p role="alert" className="bg-light-error-container text-light-on-error-container border border-light-error rounded p-gutter-md font-body text-body-md">
          {erro}
        </p>
      )}
      {carregando && <SkeletonEtapa1 />}

      {!carregando && etapa === 1 && (
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-balance">Qual assunto melhor descreve o seu problema?</h1>
            <p className="font-body text-body-md text-light-on-surface-variant hc-muted">
              Escolha a opção mais parecida com o que aconteceu. Não se preocupe se não tiver certeza absoluta.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-gutter-md" role="radiogroup" aria-label="Temas do problema">
            {categorias.map((c) => {
              const Icone = ICONES[c.icone] || Scale;
              const ativo = categoria === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => setCategoria(c.slug)}
                  className={`${classeCardOpcao(ativo)} p-gutter-lg flex items-center justify-between gap-gutter-md`}
                >
                  <span className="flex items-center gap-gutter-md min-w-0">
                    <span
                      className={`w-[44px] h-[44px] rounded-sm shrink-0 flex-none inline-flex items-center justify-center transition-colors duration-state-change ${
                        ativo
                          ? "hc-primary-btn indicador-ativo border-0 text-white"
                          : "hc-card bg-light-surface-container-lowest border border-light-outline-variant text-[#111827]"
                      }`}
                    >
                      <Icone size={24} strokeWidth={ativo ? 2.15 : 1.85} absoluteStrokeWidth aria-hidden="true" />
                    </span>
                    <span className="flex flex-col gap-gutter-xs min-w-0">
                      <span className="font-title text-title-lg">{c.nome}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant hc-muted">{c.descricao}</span>
                    </span>
                  </span>
                  <IndicadorRadio ativo={ativo} />
                </button>
              );
            })}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <button type="button" onClick={onVoltar} className="btn-secundario">
              Voltar ao início
            </button>
            <button type="button" onClick={() => setEtapa(2)} disabled={!categoria} className="btn-primario">
              Continuar para etapa 2
            </button>
          </div>
        </section>
      )}

      {!carregando && etapa === 2 && (
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-balance">Conte um pouco sobre a situação atual</h1>
            <p className="font-body text-body-md text-light-on-surface-variant hc-muted">
              Essas perguntas ajudam a definir qual órgão tem prioridade e competência para atender você.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-lg">
            {PERGUNTAS.map((p, i) => {
              const tituloId = `pergunta-${p.chave}`;
              return (
                <div key={p.chave} className="flex flex-col gap-gutter-sm">
                  <h2 id={tituloId} className="font-title text-title-lg">
                    {i + 1}. {p.texto}
                  </h2>
                  <div
                    className="cartao p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
                    role="radiogroup"
                    aria-labelledby={tituloId}
                  >
                    {[
                      [true, p.sim],
                      [false, p.nao],
                    ].map(([valor, rotulo]) => {
                      const ativo = respostas[p.chave] === valor;
                      return (
                        <button
                          key={rotulo}
                          type="button"
                          role="radio"
                          aria-checked={ativo}
                          onClick={() => setRespostas((r) => ({ ...r, [p.chave]: valor }))}
                          className={`${classeCardOpcao(ativo)} p-gutter-md flex items-center justify-between gap-gutter-md`}
                        >
                          <span className="font-label text-label-lg">{rotulo}</span>
                          <IndicadorRadio ativo={ativo} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <button type="button" onClick={() => setEtapa(1)} className="btn-secundario">
              Voltar
            </button>
            <button type="button" onClick={enviar} disabled={!completo || enviando} className="btn-primario">
              {enviando && <Loader2 size={20} strokeWidth={1.75} absoluteStrokeWidth className="animate-spin shrink-0" aria-hidden="true" />} Ver órgão indicado
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
