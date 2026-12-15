// Cliente simples da API REST. A URL base vem de VITE_API_URL.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/$/, "");

async function request(path, options) {
  let resp;
  try {
    resp = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.");
  }
  if (!resp.ok) throw new Error("O servidor não conseguiu processar o pedido. Tente novamente.");
  return resp.json();
}

export const buscarCategorias = () => request("/categorias/");

export const enviarTriagem = (respostas) =>
  request("/triagem/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(respostas),
  });
