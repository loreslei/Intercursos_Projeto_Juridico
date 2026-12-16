import { useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, Check, Download, Loader2, Lock, RefreshCw } from "lucide-react";
import DatePickerField from "@/components/ui/date-picker-field";
import { gerarPdf } from "../pdf";

const LIMITE_RELATO = 10000;
const LIMITE_OUTRA_PARTE = 200;

export default function Resultado({ resultado, onReiniciar }) {
  const { orgao, justificativa, alerta_urgencia, glossario, documentos } = resultado;
  const [marcadosOpcionais, setMarcadosOpcionais] = useState({});
  const [caso, setCaso] = useState({ oQue: "", quando: "", quem: "" });
  const [gerandoPdf, setGerandoPdf] = useState(false);

  const atualizar = (campo, limite) => (e) => {
    const valor = limite ? e.target.value.slice(0, limite) : e.target.value;
    setCaso((c) => ({ ...c, [campo]: valor }));
  };

  // Documentos obrigatórios ficam permanentemente marcados e não podem ser desmarcados.
  const marcadosEfetivos = useMemo(
    () => Object.fromEntries(documentos.map((d) => [d.id, d.obrigatorio || !!marcadosOpcionais[d.id]])),
    [documentos, marcadosOpcionais]
  );

  const alternarDoc = (doc) => {
    if (doc.obrigatorio) return;
    setMarcadosOpcionais((m) => ({ ...m, [doc.id]: !m[doc.id] }));
  };

  const feitos = documentos.filter((d) => marcadosEfetivos[d.id]).length;

  const baixarPdf = async () => {
    setGerandoPdf(true);
    try {
      await gerarPdf(resultado, marcadosEfetivos, caso);
    } finally {
      setGerandoPdf(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {alerta_urgencia && (
        <div
          role="alert"
          className="flex items-start gap-gutter-md p-gutter-md rounded-md bg-light-error-container text-light-on-error-container border border-light-error font-body text-body-md"
        >
          <AlertTriangle size={20} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0 mt-0.5" aria-hidden="true" />{" "}
          <span>{alerta_urgencia}</span>
        </div>
      )}

      <section aria-label="Órgão recomendado">
        <article className="hc-card bg-light-surface-container-lowest border border-light-primary rounded p-gutter-xl flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-secondary hc-accent-text uppercase tracking-wide">
                Órgão indicado para o seu caso
              </span>
              <h1 className="font-headline text-headline-lg">{orgao.nome}</h1>
            </div>
            <span className="hc-card inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              <BadgeCheck size={16} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0" aria-hidden="true" /> Atendimento gratuito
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
            <article
              key={g.termo}
              className="hc-card bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs"
            >
              <h3 className="font-title text-title-lg">{g.termo}</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant hc-muted text-pretty">{g.definicao}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Checklist de documentos" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md">Checklist de documentos para levar</h2>
          <span className="font-label text-label-md text-light-secondary hc-accent-text tabular-nums">
            {feitos} de {documentos.length} separados
          </span>
        </div>
        <div role="group" aria-label="Documentos obrigatórios e recomendados" className="flex flex-col gap-gutter-sm">
          {documentos.map((d) => {
            const ativo = !!marcadosEfetivos[d.id];
            const fixo = d.obrigatorio;
            return (
              <button
                key={d.id}
                type="button"
                role="checkbox"
                aria-checked={ativo}
                aria-disabled={fixo || undefined}
                onClick={() => alternarDoc(d)}
                className={`hc-card text-left flex items-center justify-between gap-gutter-md p-gutter-md rounded border transition-colors duration-state-change focus:outline-none focus-visible:border-light-primary ${
                  fixo ? "cursor-default" : "cursor-pointer"
                } ${
                  ativo
                    ? "hc-selected border-light-primary bg-light-surface-container-low"
                    : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary"
                }`}
              >
                <span className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-body text-body-md">{d.nome}</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant hc-muted inline-flex items-center gap-1.5 flex-wrap">
                    {fixo ? (
                      <>
                        <Lock size={12} strokeWidth={2} absoluteStrokeWidth className="shrink-0" aria-hidden="true" />
                        <span>Obrigatório (sempre incluído)</span>
                      </>
                    ) : (
                      <span>Recomendado</span>
                    )}
                    {d.descricao ? <span>· {d.descricao}</span> : null}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`w-[24px] h-[24px] min-w-[24px] min-h-[24px] aspect-square shrink-0 flex-none rounded-[6px] inline-flex items-center justify-center transition-colors duration-state-change ${
                    ativo
                      ? "hc-primary-btn indicador-ativo border-0 text-white"
                      : "border-[1.5px] border-light-outline-variant bg-light-surface-container-lowest"
                  }`}
                >
                  {ativo && <Check size={14} strokeWidth={2.75} absoluteStrokeWidth />}
                </span>
              </button>
            );
          })}
        </div>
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
            <span className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-label text-label-md">O que aconteceu?</span>
              <span className="font-body text-body-sm text-light-on-surface-variant hc-muted tabular-nums">
                {caso.oQue.length.toLocaleString("pt-BR")} / {LIMITE_RELATO.toLocaleString("pt-BR")}
              </span>
            </span>
            <textarea
              rows={3}
              maxLength={LIMITE_RELATO}
              value={caso.oQue}
              onChange={atualizar("oQue", LIMITE_RELATO)}
              className="campo min-h-[5.5rem] max-h-60 resize-y overflow-y-auto"
              placeholder="Ex.: O plano de saúde negou a cirurgia indicada pelo médico..."
            />
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="data-inicio" className="font-label text-label-md">
                Quando começou?
              </label>
              <DatePickerField
                id="data-inicio"
                value={caso.quando}
                onChange={(quando) => setCaso((c) => ({ ...c, quando }))}
              />
            </div>
            <label className="flex flex-col gap-gutter-xs">
              <span className="flex items-baseline justify-between gap-gutter-sm">
                <span className="font-label text-label-md">Quem é a outra parte?</span>
                <span className="font-body text-body-sm text-light-on-surface-variant hc-muted tabular-nums">
                  {caso.quem.length} / {LIMITE_OUTRA_PARTE}
                </span>
              </span>
              <input
                type="text"
                maxLength={LIMITE_OUTRA_PARTE}
                value={caso.quem}
                onChange={atualizar("quem", LIMITE_OUTRA_PARTE)}
                className="campo"
                placeholder="Ex.: Secretaria de Saúde / Plano Exemplo"
              />
            </label>
          </div>
        </form>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm pb-gutter-lg">
        <button type="button" onClick={onReiniciar} className="btn-secundario">
          <RefreshCw size={16} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0" aria-hidden="true" /> Refazer triagem
        </button>
        <button type="button" onClick={baixarPdf} disabled={gerandoPdf} className="btn-primario">
          {gerandoPdf ? (
            <Loader2 size={16} strokeWidth={1.75} absoluteStrokeWidth className="animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <Download size={16} strokeWidth={1.75} absoluteStrokeWidth className="shrink-0" aria-hidden="true" />
          )}
          Baixar Meu Guia em PDF
        </button>
      </section>
    </div>
  );
}
