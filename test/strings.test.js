import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

// Nos testes abaixo, a barra invertida do baianol# aparece dobrada ("\\").

test("strings com aspas duplas e simples", () => {
  assert.equal(saida(`se_amostrar("Colé, véi", 'ô xente', "", '');`), "Colé, véi ô xente  \n");
});

test("strings aceitam os escapes do JSON e \\'", () => {
  assert.equal(
    saida(`se_amostrar("a\\"b", 'c\\'d', "e\\'f", 'g\\"h', "\\\\ \\/");`),
    `a"b c'd e'f g"h \\ /\n`,
  );
  assert.equal(saida(`se_amostrar("1\\n2\\t3\\b\\f\\r");`), "1\n2\t3\b\f\r\n");
  assert.equal(saida(`se_amostrar("\\u00e9\\u00C9\\u0041");`), "éÉA\n");
});

test("strings mantêm a grafia original no JavaScript gerado", () => {
  assert.equal(
    gerado(`se_amostrar('Colé, \\'véi\\'', "\\u00e9\\/");`),
    `"use strict";\n\nconsole.log('Colé, \\'véi\\'', "\\u00e9\\/");\n`,
  );
});

test("escape que não existe é erro", () => {
  assertErro(`se_amostrar("a\\x");`, 'Vixe! Linha 1, coluna 15: escape "\\x" não existe');
  assertErro(`se_amostrar("\\0");`, 'Vixe! Linha 1, coluna 14: escape "\\0" não existe');
});

test("escape \\u precisa de 4 dígitos hexadecimais", () => {
  const mensagem = 'Vixe! Linha 1, coluna 14: escape "\\u" precisa de 4 dígitos hexadecimais';
  assertErro(`se_amostrar("\\u12g4");`, mensagem);
  assertErro(`se_amostrar("\\u12");`, mensagem);
});

test("string sem fechamento antes do fim da linha é erro", () => {
  const mensagem = "Vixe! Linha 2, coluna 13: string sem fechamento";
  assertErro('se_amostrar(1);\nse_amostrar("Colé);\nse_amostrar(2);', mensagem);
  assertErro("se_amostrar(1);\nse_amostrar('Colé);\r\n", mensagem);
  assertErro('se_amostrar(1);\nse_amostrar("Colé', mensagem);
  assertErro('se_amostrar(1);\nse_amostrar("Colé\\', mensagem);
});

test("string com \\r cru dentro é uma string sem fechamento", () => {
  assertErro('se_amostrar("a\rb");', "Vixe! Linha 1, coluna 13: string sem fechamento");
});
