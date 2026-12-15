import { jsPDF } from "jspdf";

let cacheFontes = null;

function arrayBufferParaBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const tamanhoBloco = 0x8000;
  const partes = [];
  for (let i = 0; i < bytes.length; i += tamanhoBloco) {
    partes.push(String.fromCharCode(...bytes.subarray(i, i + tamanhoBloco)));
  }
  return btoa(partes.join(""));
}

async function carregarGoogleSans(doc) {
  try {
    if (!cacheFontes) {
      const [regResp, boldResp] = await Promise.all([
        fetch("/fonts/GoogleSans-Regular.ttf"),
        fetch("/fonts/GoogleSans-Bold.ttf"),
      ]);
      if (!regResp.ok || !boldResp.ok) throw new Error("Falha ao carregar Google Sans");
      const [regBuf, boldBuf] = await Promise.all([regResp.arrayBuffer(), boldResp.arrayBuffer()]);
      cacheFontes = {
        regular: arrayBufferParaBase64(regBuf),
        bold: arrayBufferParaBase64(boldBuf),
      };
    }
    doc.addFileToVFS("GoogleSans-Regular.ttf", cacheFontes.regular);
    doc.addFont("GoogleSans-Regular.ttf", "GoogleSans", "normal");
    doc.addFileToVFS("GoogleSans-Bold.ttf", cacheFontes.bold);
    doc.addFont("GoogleSans-Bold.ttf", "GoogleSans", "bold");
    return "GoogleSans";
  } catch {
    return "helvetica";
  }
}

/**
 * Gera o "Meu Guia" em PDF diretamente no navegador usando a fonte Google Sans.
 * @param {object} resultado  resposta de /api/triagem/
 * @param {Record<number, boolean>} marcados  ids dos documentos já reunidos
 * @param {{oQue:string, quando:string, quem:string}} caso  resumo digitado
 */
export async function gerarPdf(resultado, marcados, caso) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const familiaFonte = await carregarGoogleSans(doc);
  const W = 210, M = 18, LARGURA = W - M * 2;
  let y = M;

  // Quebra de página automática.
  const garantir = (h) => {
    if (y + h > 285) {
      doc.addPage();
      y = M;
    }
  };
  const texto = (t, { size = 11, bold = false, gap = 5.5, indent = 0 } = {}) => {
    doc.setFont(familiaFonte, bold ? "bold" : "normal").setFontSize(size);
    doc.splitTextToSize(String(t || "-"), LARGURA - indent).forEach((linha) => {
      garantir(gap);
      doc.text(linha, M + indent, y);
      y += gap;
    });
  };
  const titulo = (t) => {
    y += 4;
    garantir(12);
    texto(t, { size: 14, bold: true, gap: 7 });
    doc.line(M, y - 4, W - M, y - 4);
    y += 1;
  };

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
  doDocs(resultado.documentos.filter((d) => marcados[d.id]), "Documentos separados / obrigatórios:");
  doDocs(resultado.documentos.filter((d) => !marcados[d.id]), "Recomendados ainda pendentes:");

  titulo("Resumo do meu caso");
  texto("O que aconteceu?", { bold: true });
  texto(caso.oQue, { indent: 3 });
  texto("Quando começou?", { bold: true });
  // A data é armazenada em AAAA-MM-DD; converte para DD/MM/AAAA.
  const [ano, mes, dia] = (caso.quando || "").split("-");
  texto(ano ? `${dia}/${mes}/${ano}` : "", { indent: 3 });
  texto("Quem é a outra parte?", { bold: true });
  texto(caso.quem, { indent: 3 });

  if (resultado.glossario.length) {
    titulo("Palavras que você pode ouvir");
    resultado.glossario.forEach((g) => {
      texto(g.termo, { bold: true });
      texto(g.definicao, { indent: 3 });
    });
  }

  y += 6;
  texto(
    "Este guia é apenas informativo e de triagem. Não substitui advogado, defensor público ou promotor de justiça.",
    { size: 8.5, gap: 4 }
  );

  doc.save("meu-guia-cidadao.pdf");
}
