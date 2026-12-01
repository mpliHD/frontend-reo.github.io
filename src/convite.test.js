import { test } from "node:test";
import assert from "node:assert/strict";
import { lerConvite, lerToken, rotaDoHash, tokenDoHash } from "./convite.js";

// Monta um JWT de mentira (assinatura não importa: o site não confere).
function jwt(payload) {
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.assinatura`;
}

test("token só sai de um hash de convite", () => {
  assert.equal(tokenDoHash("#/convite/abc.def.ghi"), "abc.def.ghi");
  assert.equal(tokenDoHash("#/convite/abc.def.ghi?x=1"), "abc.def.ghi");
  assert.equal(tokenDoHash("#/outra"), null);
  assert.equal(tokenDoHash(""), null);
});

test("lê nome com acento, e-mail, papel, matrícula e validade", () => {
  const c = lerConvite(jwt({ sub: "marcos@cptm.sp.gov.br", name: "Marcos Vinícius", role: "tecnico", exp: 1793000000 }));
  assert.equal(c.nome, "Marcos Vinícius");
  assert.equal(c.email, "marcos@cptm.sp.gov.br");
  assert.equal(c.papel, "tecnico");
  assert.equal(c.matricula, null);
  assert.equal(c.expiraEm.toISOString(), new Date(1793000000 * 1000).toISOString());
});

test("token malformado vira null", () => {
  assert.equal(lerConvite("nao-e-jwt"), null);
  assert.equal(lerConvite("a.%%%.c"), null);
});

test("rota do hash: convite e nova senha", () => {
  assert.deepEqual(rotaDoHash("#/redefinir-senha/a.b.c"), { tipo: "redefinir-senha", token: "a.b.c" });
  assert.deepEqual(rotaDoHash("#/convite/a.b.c"), { tipo: "convite", token: "a.b.c" });
  assert.equal(rotaDoHash("#/outra/a.b.c"), null);
  assert.equal(tokenDoHash("#/redefinir-senha/a.b.c"), null); // não confunde com convite
});

test("lerToken traz tipo e validade", () => {
  const t = lerToken(jwt({ sub: "id", type: "password_reset", exp: 1793000000 }));
  assert.equal(t.tipo, "password_reset");
  assert.equal(t.expiraEm.getTime(), 1793000000 * 1000);
  assert.equal(lerToken("lixo"), null);
});
