// LINK DE CONVITE
// A API gera links no formato <INVITE_BASE_URL>/convite/<token>. Como o site
// é estático (GitHub Pages, sem rota no servidor), a base termina em "#":
// https://mplihd.github.io/frontend-reo.github.io/#/convite/<token>.
// O token é um JWT assinado pela API. Aqui só LEMOS o conteúdo para mostrar
// nome, e-mail e papel na tela; quem confere a assinatura e a validade é a
// API, em POST /auth/convite/aceitar.

// "#/convite/abc.def.ghi" → "abc.def.ghi" (ou null se não for um convite).
export function tokenDoHash(hash) {
  const rota = rotaDoHash(hash);
  return rota?.tipo === "convite" ? rota.token : null;
}

// Links que abrem uma tela própria antes do login: convite e nova senha
// (#/redefinir-senha/<token>, gerado pelo admin). → { tipo, token } ou null.
export function rotaDoHash(hash) {
  const m = /^#\/(convite|redefinir-senha)\/([^/?#]+)/.exec(hash || "");
  return m ? { tipo: m[1], token: decodeURIComponent(m[2]) } : null;
}

// Conteúdo de qualquer token da API, só para exibir (tipo e validade);
// a API é quem confere assinatura e validade. Null se estiver malformado.
export function lerToken(token) {
  const p = payload(token);
  return p ? { tipo: p.type ?? "", expiraEm: p.exp ? new Date(p.exp * 1000) : null } : null;
}

function payload(token) {
  try {
    const parte = token.split(".")[1];
    const base64 = parte.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(parte.length / 4) * 4, "=");
    // atob devolve bytes; TextDecoder recupera os acentos (UTF-8) do nome.
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

// Conteúdo do convite para exibir, ou null se o token estiver malformado.
export function lerConvite(token) {
  const p = payload(token);
  if (!p) return null;
  return {
    email: p.sub ?? "",
    nome: p.name ?? "",
    papel: p.role ?? "",
    matricula: p.registration ?? null,
    expiraEm: p.exp ? new Date(p.exp * 1000) : null,
  };
}
