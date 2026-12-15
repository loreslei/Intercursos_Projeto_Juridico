import { jsPDF } from "jspdf";

/**
 * Gera o "Meu Guia" em PDF diretamente no navegador.
 * @param {object} resultado  resposta de /api/triagem/
 * @param {Record<number, boolean>} marcados  ids dos documentos já reunidos
 * @param {{oQue:string, quando:string, quem:string}} caso  resumo digitado
 */
export function gerarPdf(resultado, marcados, caso) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 18, LARGURA = W - M * 2;
  let y = M;

  // Quebra de página automática.
  const garantir = (h) => { if (y + h > 285) { doc.addPage(); y = M; } };
  const texto = (t, { size = 11, bold = false, gap = 5.5, indent = 0 } = {}) => {
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    doc.splitTextToSize(String(t || "-"), LARGURA - indent).forEach((linha) => {
      garantir(gap);
      doc.text(linha, M + indent, y);
      y += gap;
    });
  };
  const titulo = (t) => { y += 4; garantir(12); texto(t, { size: 14, bold: true, gap: 7 }); doc.line(M, y - 4, W - M, y - 4); y += 1; };

  texto("Guia Cidadão – Meu Guia de Atendimento", { size: 18, bold: true, gap: 9 });
  texto(`Gerado em ${new Date().toLocaleDateString("pt-BR")}`, { size: 9 });

  titulo("Órgão indicado");
  texto(resultado.orgao.nome, { size: 13, bold: true });
  texto(`Tema: ${resultado.categoria.nome}`);
  texto(resultado.justificativa);
  texto(resultado.orgao.o_que_faz);
  if (resultado.orgao.como_atende) texto(`Como procurar: ${resultado.orgao.como_atende}`);
  if (resultado.orgao.telefone) texto(`Telefone: ${resultado.orgao.telefone}`);
  if (resultado.alerta_urgencia) texto(`ATENÇÃO: ${resultado.alerta_urgencia}`, { bold: true });

  titulo("Checklist de documentos");
  const doDocs = (lista, rotulo) => {
    if (!lista.length) return;
    texto(rotulo, { bold: true });
    lista.forEach((d) => {
      texto(`${marcados[d.id] ? "[X]" : "[  ]"} ${d.nome}${d.obrigatorio ? " (obrigatório)" : ""}`, { indent: 3 });
      if (d.descricao) texto(d.descricao, { size: 9, gap: 4.5, indent: 11 });
    });
  };
  doDocs(resultado.documentos.filter((d) => marcados[d.id]), "Já tenho:");
  doDocs(resultado.documentos.filter((d) => !marcados[d.id]), "Ainda falta reunir:");

  titulo("Resumo do meu caso");
  texto("O que aconteceu?", { bold: true });
  texto(caso.oQue, { indent: 3 });
  texto("Quando começou?", { bold: true });
  // O input type="date" entrega AAAA-MM-DD; converte para DD/MM/AAAA.
  const [ano, mes, dia] = (caso.quando || "").split("-");
  texto(ano ? `${dia}/${mes}/${ano}` : "", { indent: 3 });
  texto("Quem é a outra parte?", { bold: true });
  texto(caso.quem, { indent: 3 });

  if (resultado.glossario.length) {
    titulo("Palavras que você pode ouvir");
    resultado.glossario.forEach((g) => { texto(g.termo, { bold: true }); texto(g.definicao, { indent: 3 }); });
  }

  y += 6;
  texto("Este guia é apenas informativo e de triagem. Não substitui advogado, defensor público ou promotor de justiça.", { size: 8.5, gap: 4 });

  doc.save("meu-guia-cidadao.pdf");
}
