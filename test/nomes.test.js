import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, saida } from "./auxiliares.js";

const RESERVADA = "é palavra reservada do JavaScript e não pode ser usada no baianol#";

test("palavra reservada do JavaScript é erro como comando e como nome", () => {
  assertErro("if (x) { }", `Vixe! Linha 1, coluna 1: "if" ${RESERVADA}; use "se_ligue"`);
  assertErro("bahea x;\nlet y = 1;", `Vixe! Linha 2, coluna 1: "let" ${RESERVADA}; use "bahea"`);
  assertErro("bahea x = true;", `Vixe! Linha 1, coluna 11: "true" ${RESERVADA}; use "rebocado"`);
  assertErro("bahea class = 1;", `Vixe! Linha 1, coluna 7: "class" ${RESERVADA}`);
  for (const palavra of ["eval", "arguments", "undefined", "NaN", "Infinity", "await", "yield"]) {
    assertErro(`se_amostrar(${palavra});`, `Vixe! Linha 1, coluna 13: "${palavra}" ${RESERVADA}`);
  }
});

test('palavra reservada do JavaScript depois de "." é erro; entre colchetes funciona', () => {
  assertErro(
    "bahea mapa;\nmapa.delete(1);",
    `Vixe! Linha 2, coluna 6: "delete" ${RESERVADA}; use ["delete"] no lugar de ".delete"`,
  );
  assertErro(
    "bahea o;\no . new;",
    `Vixe! Linha 2, coluna 5: "new" ${RESERVADA}; use ["new"] no lugar de ".new"`,
  );
  assert.equal(saida('se_amostrar(Map["prototype"]["delete"]["name"]);'), "delete\n");
});

test("lexema usado como nome é erro", () => {
  const descricao = "é um lexema do baianol# e não pode ser usado como nome";
  assertErro("bahea aonde = 1;", `Vixe! Linha 1, coluna 7: "aonde" ${descricao}`);
  assertErro("por_vida se_ligue = 1;", `Vixe! Linha 1, coluna 10: "se_ligue" ${descricao}`);
  assertErro("bahea o;\no.vazio = 1;", `Vixe! Linha 2, coluna 3: "vazio" ${descricao}`);
  assertErro("bahea x = aonde;", `Vixe! Linha 1, coluna 11: "aonde" ${descricao}`);
  assertErro("se_amostrar(1, bahea);", `Vixe! Linha 1, coluna 16: "bahea" ${descricao}`);
});

test("partes de expressões-chave podem ser nomes", () => {
  assert.equal(
    saida("bahea se = 1;\nbahea vida = 2;\npor_vida gas = 3;\nse_amostrar(se, vida, gas);"),
    "1 2 3\n",
  );
  assertErro(
    "bahea se_ligue = 1;",
    'Vixe! Linha 1, coluna 7: "se_ligue" é um lexema do baianol# e não pode ser usado como nome',
  );
});

test("nome igual a um lexema com outra caixa é erro com a grafia oficial", () => {
  assertErro("Bahea x = 1;", 'Vixe! Linha 1, coluna 1: escreva "bahea", em minúsculas');
  assertErro("SE_AMOSTRAR(1);", 'Vixe! Linha 1, coluna 1: escreva "se_amostrar", em minúsculas');
  assertErro("bahea x = Vazio;", 'Vixe! Linha 1, coluna 11: escreva "vazio", em minúsculas');
});

test("lexema escrito com acento é erro com a grafia oficial", () => {
  assertErro("bahêa x = 1;", 'Vixe! Linha 1, coluna 1: escreva "bahea", sem acento');
  assertErro("bahea x;\n  x = culhúda;", 'Vixe! Linha 2, coluna 7: escreva "culhuda", sem acento');
  assertErro(
    "Bahêa x = 1;",
    'Vixe! Linha 1, coluna 1: escreva "bahea", em minúsculas e sem acento',
  );
  // "ê" decomposto: "e" seguido do acento circunflexo combinado (U+0302)
  assertErro("bahêa x = 1;", 'Vixe! Linha 1, coluna 1: escreva "bahea", sem acento');
});

test("caractere fora do ASCII fora de strings e comentários é erro", () => {
  const descricao = "fora do ASCII só pode aparecer dentro de strings e comentários";
  assertErro("bahea ação = 1;", `Vixe! Linha 1, coluna 8: caractere "ç" ${descricao}`);
  assertErro("bahea x;\nx = éguas;", `Vixe! Linha 2, coluna 5: caractere "é" ${descricao}`);
  assertErro("se_amostrar(1); 😀", `Vixe! Linha 1, coluna 17: caractere "😀" ${descricao}`);
  // "ç" decomposto: "c" seguido da cedilha combinada (U+0327); o erro aponta o "ç" inteiro
  assertErro(
    "bahea ac\u0327a\u0303o = 1;",
    `Vixe! Linha 1, coluna 8: caractere "c\u0327" ${descricao}`,
  );
  assertErro("bahea x = 1 × 2;", `Vixe! Linha 1, coluna 13: caractere "×" ${descricao}`);
  assert.equal(saida('se_amostrar("ação"); // comentário com ação\n/* é */'), "ação\n");
});

test("expressão-chave escrita com espaços é erro com a grafia oficial", () => {
  const espacos = 'com "_" no lugar dos espaços';
  assertErro("se amostrar(1);", `Vixe! Linha 1, coluna 1: escreva "se_amostrar", ${espacos}`);
  assertErro("bahea x;\nx = por  vida;", `Vixe! Linha 2, coluna 5: escreva "por_vida", ${espacos}`);
  assertErro(
    "{ abrir o gás; }",
    `Vixe! Linha 1, coluna 3: escreva "abrir_o_gas", sem acento e ${espacos}`,
  );
  assertErro(
    "Se ligue (x) { }",
    `Vixe! Linha 1, coluna 1: escreva "se_ligue", em minúsculas e ${espacos}`,
  );
  assertErro(
    "Abrir o Gás;",
    `Vixe! Linha 1, coluna 1: escreva "abrir_o_gas", em minúsculas, sem acento e ${espacos}`,
  );
});

test('"rame-rame" com hífen é a subtração "rame - rame"', () => {
  assert.equal(saida("bahea rame = 5;\nse_amostrar(rame-rame);"), "0\n");
});

test('nome que começa com "__baianol_" é erro', () => {
  const descricao = 'começa com "__baianol_", prefixo reservado ao transpilador';
  assertErro("bahea __baianol_x = 1;", `Vixe! Linha 1, coluna 7: "__baianol_x" ${descricao}`);
  assertErro("se_amostrar(__baianol_);", `Vixe! Linha 1, coluna 13: "__baianol_" ${descricao}`);
  assert.equal(
    saida("bahea __baianol = 1;\nbahea _baianol_x = 2;\nse_amostrar(__baianol, _baianol_x);"),
    "1 2\n",
  );
});
