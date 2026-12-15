import { useState } from "react";
import { AlertTriangle, CalendarDays, Download, RefreshCw, BadgeCheck } from "lucide-react";
import { gerarPdf } from "../pdf";

export default function Resultado({ resultado, onReiniciar }) {
  const { orgao, justificativa, alerta_urgencia, glossario, documentos } = resultado;
  const [marcados, setMarcados] = useState({});
  const [caso, setCaso] = useState({ oQue: "", quando: "", quem: "" });

  const atualizar = (campo) => (e) => setCaso((c) => ({ ...c, [campo]: e.target.value }));
  const feitos = documentos.filter((d) => marcados[d.id]).length;
  // Primeiro parágrafo = por que; segundo = o que o órgão faz.
  return (
    <div className="flex flex-col gap-gutter-xl">
      {alerta_urgencia && (
        <div role="alert" className="flex items-start gap-gutter-md p-gutter-md rounded-md bg-light-error-container text-light-on-error-container border border-light-error font-body text-body-md">
          <AlertTriangle size={22} className="shrink-0 mt-0.5" aria-hidden="true" /> <span>{alerta_urgencia}</span>
        </div>
      )}

      <section aria-label="Órgão recomendado">
        <article className="hc-card bg-light-surface-container-lowest border border-light-primary rounded p-gutter-xl flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-secondary hc-accent-text uppercase tracking-wide">Órgão indicado para o seu caso</span>
              <h1 className="font-headline text-headline-lg">{orgao.nome}</h1>
            </div>
            <span className="hc-card inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              <BadgeCheck size={16} aria-hidden="true" /> Atendimento gratuito
            </span>
          </header>
          <div className="flex flex-col gap-gutter-md max-w-prose">
            <p className="font-body text-body-md text-pretty">{justificativa}</p>
            <p className="font-body text-body-md text-light-on-surface-variant hc-muted text-pretty">{orgao.o_que_faz}</p>
            {orgao.como_atende && (
              <p className="font-body text-body-sm text-light-on-surface-variant hc-muted">
                {orgao.como_atende} {orgao.telefone && <>Telefone: <strong>{orgao.telefone}</strong>.</>}
              </p>
            )}
          </div>
        </article>
      </section>

      <section aria-label="Glossário rápido" className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md">Palavras que você pode ouvir no atendimento</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {glossario.map((g) => (
            <article key={g.termo} className="hc-card bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-lg">{g.termo}</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant hc-muted text-pretty">{g.definicao}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Checklist de documentos" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Checklist de documentos para levar</h2>
          <span className="font-label text-label-md text-light-secondary hc-accent-text tabular-nums">{feitos} de {documentos.length} separados</span>
        </div>
        <fieldset className="flex flex-col gap-gutter-sm">
          <legend className="sr-only">Documentos obrigatórios e recomendados</legend>
          {documentos.map((d) => (
            <label key={d.id} className="hc-card flex items-center gap-gutter-md p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary cursor-pointer transition-colors duration-state-change">
              <input type="checkbox" checked={!!marcados[d.id]} onChange={() => setMarcados((m) => ({ ...m, [d.id]: !m[d.id] }))}
                className="h-5 w-5 rounded-sm accent-light-primary shrink-0" />
              <span className="flex flex-col gap-gutter-xs">
                <span className="font-body text-body-md">{d.nome}</span>
                <span className="font-label text-label-sm text-light-on-surface-variant hc-muted">
                  {d.obrigatorio ? "Obrigatório" : "Recomendado"}{d.descricao ? ` · ${d.descricao}` : ""}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      </section>

      <section aria-label="Resumo opcional do caso" className="cartao p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md">Organize seu relato (opcional)</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant hc-muted">
            Escreva com suas próprias palavras. Nada é enviado: o resumo fica só no seu aparelho e sai organizado no PDF.
          </p>
        </div>
        <form className="flex flex-col gap-gutter-md" onSubmit={(e) => e.preventDefault()}>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md">O que aconteceu?</span>
            <textarea rows={3} value={caso.oQue} onChange={atualizar("oQue")} className="campo"
              placeholder="Ex.: O plano de saúde negou a cirurgia indicada pelo médico..." />
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="data-inicio" className="font-label text-label-md">Quando começou?</label>
              <div className="relative flex items-center">
                <CalendarDays size={20} className="absolute left-3 text-light-primary hc-accent-text pointer-events-none" aria-hidden="true" />
                <input id="data-inicio" type="date" value={caso.quando} onChange={atualizar("quando")} className="campo pl-10" />
              </div>
            </div>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md">Quem é a outra parte?</span>
              <input type="text" value={caso.quem} onChange={atualizar("quem")} className="campo"
                placeholder="Ex.: Secretaria de Saúde / Plano Exemplo" />
            </label>
          </div>
        </form>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm pb-gutter-lg">
        <button type="button" onClick={onReiniciar} className="btn-secundario">
          <RefreshCw size={18} aria-hidden="true" /> Refazer triagem
        </button>
        <button type="button" onClick={() => gerarPdf(resultado, marcados, caso)} className="btn-primario">
          <Download size={18} aria-hidden="true" /> Baixar Meu Guia em PDF
        </button>
      </section>
    </div>
  );
}
