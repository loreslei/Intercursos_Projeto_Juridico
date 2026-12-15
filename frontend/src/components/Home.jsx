import { Info } from "lucide-react";

const PASSOS = [
  ["Escolha o tema do problema", "Compras, saúde, família, vizinhança ou direitos da comunidade."],
  ["Responda perguntas rápidas", "Entendemos se há urgência ou necessidade de atendimento gratuito."],
  ["Gere seu guia e checklist", "Veja os documentos necessários e baixe tudo em PDF para o atendimento."],
];

export default function Home({ onIniciar }) {
  return (
    <div className="flex flex-col gap-section">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-balance">
            Descubra onde buscar ajuda para o seu problema, sem termos difíceis.
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant hc-muted max-w-prose text-pretty">
            Em poucos minutos, você entende qual órgão público pode atender seu caso — Defensoria Pública,
            Procon, Ministério Público ou Juizado Especial — e leva a lista certa de documentos.
          </p>

          <div className="pt-gutter-sm">
            <button type="button" onClick={onIniciar} className="btn-primario">
              Descobrir onde buscar ajuda
            </button>
          </div>
        </div>

        <aside className="lg:col-span-5 cartao p-gutter-lg flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-title-lg border-b border-light-outline-variant pb-gutter-sm">
            Como funciona em 3 passos simples
          </h2>
          <ol className="flex flex-col gap-gutter-md">
            {PASSOS.map(([titulo, texto], i) => (
              <li key={titulo} className="flex items-start gap-gutter-md">
                <span className="hc-card w-8 h-8 aspect-square rounded-full inline-flex items-center justify-center font-label text-label-sm tabular-nums text-light-primary hc-accent-text bg-light-surface-container border border-light-outline-variant shrink-0 flex-none">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-label text-label-lg">{titulo}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant hc-muted">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </section>

      <section aria-label="Aviso legal">
        <div
          role="region"
          aria-label="Aviso legal informativo"
          className="hc-card flex items-start gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant"
        >
          <Info size={20} strokeWidth={1.75} absoluteStrokeWidth className="text-light-primary hc-accent-text shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-label text-label-lg">Aviso importante sobre esta ferramenta</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant hc-muted text-pretty">
              O Guia Cidadão tem caráter exclusivamente informativo e de triagem administrativa. Ele ajuda você a
              se preparar, mas não substitui a orientação de um advogado, defensor público ou promotor de justiça.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
