import { test } from "node:test";
import assert from "node:assert/strict";
import { transpilar, ErroTranspilacao } from "../src/transpilar.js";
import { assertErro } from "./auxiliares.js";

test("o erro do transpilador traz a linha, a coluna e a descrição", () => {
  assert.throws(
    () => transpilar("se_amostrar(1);\n  @", { tipo: "programa" }),
    (erro) => {
      assert.ok(erro instanceof ErroTranspilacao);
      assert.equal(erro.linha, 2);
      assert.equal(erro.coluna, 3);
      assert.equal(erro.descricao, 'caractere "@" não pertence à linguagem');
      assert.equal(erro.message, 'Vixe! Linha 2, coluna 3: caractere "@" não pertence à linguagem');
      return true;
    },
  );
});

test("caractere fora da linguagem é erro", () => {
  assertErro(
    "se_amostrar(1) #",
    'Vixe! Linha 1, coluna 16: caractere "#" não pertence à linguagem',
  );
  assertErro(
    "se_amostrar(1 & 2);",
    'Vixe! Linha 1, coluna 15: caractere "&" não pertence à linguagem',
  );
});

test("\\n, \\r\\n e \\r sozinho contam, cada um, como uma quebra de linha", () => {
  assertErro(
    "se_amostrar(1);\r\nse_amostrar(2);\rse_amostrar(3);\n\r\n  @",
    'Vixe! Linha 5, coluna 3: caractere "@" não pertence à linguagem',
  );
});

test("a coluna conta caracteres, inclusive os de fora do ASCII dentro de strings", () => {
  assertErro(
    'se_amostrar("ã😀") @',
    'Vixe! Linha 1, coluna 19: caractere "@" não pertence à linguagem',
  );
});

test('";" faltando é erro logo depois do comando', () => {
  assertErro("se_amostrar(1)\nse_amostrar(2);", 'Vixe! Linha 1, coluna 15: esperava ";"');
  assertErro('se_amostrar(1);\nse_amostrar("oi")', 'Vixe! Linha 2, coluna 18: esperava ";"');
});

test("se_amostrar exige parênteses e argumentos separados por vírgula", () => {
  assertErro("se_amostrar 1);", 'Vixe! Linha 1, coluna 13: esperava "("');
  assertErro("se_amostrar(1 2);", 'Vixe! Linha 1, coluna 15: esperava "," ou ")"');
  assertErro("se_amostrar(1", 'Vixe! Linha 1, coluna 14: esperava "," ou ")"');
  assertErro("se_amostrar(1,);", "Vixe! Linha 1, coluna 15: esperava uma expressão");
});

test("se_amostrar usado como expressão é erro", () => {
  assertErro(
    "se_amostrar(1, se_amostrar(2));",
    'Vixe! Linha 1, coluna 16: "se_amostrar" é um comando, não uma expressão',
  );
});

test("lexema dentro de uma expressão é erro", () => {
  const descricao = "não pode aparecer dentro de uma expressão";
  assertErro("se_ligue (bahea x = 1) {}", `Vixe! Linha 1, coluna 11: "bahea" ${descricao}`);
  assertErro("se_amostrar(bahea x = 1);", `Vixe! Linha 1, coluna 13: "bahea" ${descricao}`);
  assertErro("bahea y = por_vida z = 2;", `Vixe! Linha 1, coluna 11: "por_vida" ${descricao}`);
  assertErro("bahea y = bahea;", `Vixe! Linha 1, coluna 11: "bahea" ${descricao}`);
  assertErro("bahea x = aonde;", `Vixe! Linha 1, coluna 11: "aonde" ${descricao}`);
  assertErro("se_amostrar(1, bahea);", `Vixe! Linha 1, coluna 16: "bahea" ${descricao}`);
});
