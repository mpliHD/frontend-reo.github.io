// NOVA SENHA (link gerado pelo admin)
// Aberta pelo link que o admin manda por e-mail (#/redefinir-senha/<token>).
// A pessoa cria a senha nova em POST /auth/senha/redefinir, que já devolve os
// tokens: entra direto. O link vale uma vez só e por tempo limitado (a API
// confere); aqui só lemos a validade para mostrar na tela.
import { useState } from "react";
import { ChevronRight, KeyRound, Loader2 } from "lucide-react";
import { MODO_DEMO } from "../config.js";
import { api } from "../api/index.js";
import { lerToken } from "../convite.js";
import { usuarioDaApi } from "../papeis.js";
import { Btn, COLOR, FONT_BODY, FONT_DISPLAY, Field, FontLoader, Label, MarcaSistema, Panel } from "../ui.jsx";

function mensagemErro(erro) {
  if (erro.code === "token_expired") return "Este link expirou. Peça um novo ao administrador.";
  if (erro.code === "invalid_token") return "Este link já foi usado ou não é válido. Peça um novo ao administrador.";
  if (erro.code === "inactive_user") return "Este usuário está desativado. Fale com o administrador.";
  if (erro.status === 422) return "A senha precisa ter pelo menos 8 caracteres.";
  return erro.detail;
}

export function RedefinirSenha({ token, onConcluido, onIrParaLogin }) {
  const conteudo = lerToken(token);
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const vencido = conteudo?.expiraEm && conteudo.expiraEm < new Date();

  async function salvar(e) {
    e?.preventDefault?.();
    if (enviando) return;
    setErro("");
    if (senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.");
    if (senha !== confirmacao) return setErro("As duas senhas não são iguais.");
    setEnviando(true);
    try {
      const u = await api.redefinirSenha(token, senha);
      onConcluido(usuarioDaApi(u));
    } catch (erroApi) {
      setErro(mensagemErro(erroApi));
      setEnviando(false);
    }
  }

  let corpo;
  if (MODO_DEMO) {
    corpo = <div style={{ fontSize: 13, lineHeight: 1.6, color: COLOR.textDim }}>A troca de senha só funciona com a API ligada. Este site está em modo demonstração.</div>;
  } else if (!conteudo || conteudo.tipo !== "password_reset") {
    corpo = <div role="alert" style={{ fontSize: 13, color: COLOR.red }}>Este link de nova senha não é válido. Confira se ele foi copiado inteiro.</div>;
  } else {
    corpo = (
      <div onKeyDown={(e) => e.key === "Enter" && salvar(e)} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {conteudo.expiraEm && (
          <div style={{ fontSize: 12, color: vencido ? COLOR.red : COLOR.textDim }}>
            {vencido ? "Este link venceu em" : "Link válido até"} {conteudo.expiraEm.toLocaleString("pt-BR")}. Ele funciona uma única vez.
          </div>
        )}
        <Field label="Nova senha" value={senha} onChange={setSenha} placeholder="mínimo 8 caracteres" type="password" />
        <Field label="Repita a nova senha" value={confirmacao} onChange={setConfirmacao} placeholder="a mesma senha" type="password" />
        {erro && <div role="alert" style={{ color: COLOR.red, fontSize: 12.5 }}>{erro}</div>}
        <Btn onClick={salvar} full>
          {enviando ? <><Loader2 size={15} className="spin" />Salvando…</> : <>Salvar e entrar<ChevronRight size={15} /></>}
        </Btn>
      </div>
    );
  }

  return (
    <div className="app-shell" style={{ background: COLOR.bg, color: COLOR.text, fontFamily: FONT_BODY, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <FontLoader />
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ marginBottom: 24 }}>
          <MarcaSistema altura={34} />
        </div>
        <Panel style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <KeyRound size={15} color={COLOR.red} />
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 15 }}>Criar nova senha</span>
          </div>
          {corpo}
        </Panel>
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <button onClick={onIrParaLogin} style={{ background: "none", border: "none", color: COLOR.blue, cursor: "pointer", fontSize: 12.5, fontFamily: FONT_BODY }}>
            Lembrei a senha: ir para o login
          </button>
        </div>
        <div style={{ marginTop: 6, textAlign: "center" }}><Label>O link foi gerado pelo administrador do sistema</Label></div>
      </div>
    </div>
  );
}
