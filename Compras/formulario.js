
// Cole aqui a URL gerada pelo gatilho "Quando uma solicitação HTTP é recebida" do Power Automate
const POWER_AUTOMATE_URL = "https://default0e7c664ad90541ddb08f6ce92461eb.0b.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/08/workflows/7d61aab81e7147f4878fd0d369a8a3a1/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=15jEMhRJ8VbHbR7fCOxB-pk1UHFRU4W7WRKLb3vRIt4";

// ============ ENVIO ============
const BTN_ENVIAR_HTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Enviar Solicitação`;

// Monta uma linha por item, com chaves iguais às colunas da tabela do Excel
function montarPayload() {
  const s = state.solicitante;
  const protocolo = "SC-" + state.protocolo;
  const dataEnvio = new Date().toLocaleString("pt-BR");
  const departamento = s.departamento === "Other / Outro" ? (s.departamentoOutro || "") : s.departamento;
  const finalidade = s.finalidade === "Other / Outro" ? s.finalidadeOutra : s.finalidade;

  const itens = state.itens.map((it, i) => ({
    protocolo, dataEnvio,
    solicitante: s.solicitante, email: s.email, campus: s.campus, departamento, finalidade,
    nItem: i + 1,
    categoria: it.categoria, material: it.nome,
    quantidade: Number(it.quantidade), unidade: it.unidade,
    qtdEmbalagem: it.qtdEmbalagem ? Number(it.qtdEmbalagem) : "",
    marca: it.marca, modelo: it.modelo, cor: it.cor, tamanho: it.tamanho,
    especificacoes: it.especificacoes, aceitaSimilar: it.similar,
    link1: it.link1, link2: it.link2, linksExtras: (it.linksExtras || []).join(" | "),
    anexoFoto: it.anexoFoto, anexoCatalogo: it.anexoCatalogo, anexoPrint: it.anexoPrint, anexoPdf: it.anexoPdf,
    arquivosEnviados: (it.arquivos || []).map(a => `item${i + 1}_${a.filename}`).join(" | "),
    observacoes: it.observacoes, prioridade: it.prioridade, motivoUrgencia: it.urgencia,
    // arquivos anexados direto (o fluxo salva cada um no SharePoint)
    arquivos: (it.arquivos || []).map(a => ({ nome: `item${i + 1}_${a.filename}`, base64: a.base64 })),
  }));

  return { protocolo, dataEnvio, solicitante: s.solicitante, email: s.email, totalItens: itens.length, itens };
}

$("#btn-enviar").addEventListener("click", async () => {
  const btn = $("#btn-enviar");
  if (!POWER_AUTOMATE_URL) { toast("Configure POWER_AUTOMATE_URL no formulario.js.", "error"); return; }

  btn.disabled = true;
  btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" style="animation:spin 1s linear infinite;"><path d="M12 2a10 10 0 019 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg> Enviando...`;

  try {
    // text/plain + no-cors evita o bloqueio de CORS (o Power Automate não responde ao "preflight").
    // Efeito colateral: o navegador não consegue ler a resposta, só sabe se o envio saiu da rede.
    await fetch(POWER_AUTOMATE_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(montarPayload()),
    });
    showSuccessModal(state.protocolo);
  } catch (err) {
    console.error(err);
    toast("Falha de conexão ao enviar: " + err.message, "error");
    btn.disabled = false;
    btn.innerHTML = BTN_ENVIAR_HTML;
  }
});

// Spinner CSS
const styleEl = document.createElement("style");
styleEl.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleEl);

function showSuccessModal(protocolo) {
  $("#modal-protocol").textContent = "SC-" + protocolo;
  $("#success-modal").classList.add("show");
  $("#success-modal").setAttribute("aria-hidden", "false");
}

$("#btn-nova").addEventListener("click", () => {
  location.reload();
});