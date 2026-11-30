import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

test("rame_rame vira while e repete enquanto a condição vale", () => {
  const fonte = "bahea i = 0;\nrame_rame (i < 3) {\n  se_amostrar(i);\n  i++;\n}";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\nlet i = 0;\nwhile (i < 3) {\n  console.log(i);\n  i++;\n}\n',
  );
  assert.equal(saida(fonte), "0\n1\n2\n");
});

test("abrir_o_gas e deu_reverterio viram break e continue", () => {
  const fonte =
    "bahea i = 0;\n" +
    "rame_rame (rebocado) {\n" +
    "  i++;\n" +
    "  se_ligue (i == 2) { deu_reverterio; }\n" +
    "  se_ligue (i > 4) { abrir_o_gas; }\n" +
    "  se_amostrar(i);\n" +
    "}";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\n' +
      "let i = 0;\n" +
      "while (true) {\n" +
      "  i++;\n" +
      "  if (i == 2) {\n" +
      "    continue;\n" +
      "  }\n" +
      "  if (i > 4) {\n" +
      "    break;\n" +
      "  }\n" +
      "  console.log(i);\n" +
      "}\n",
  );
  assert.equal(saida(fonte), "1\n3\n4\n");
});

test("abrir_o_gas e deu_reverterio fora de uma repetição são erro", () => {
  const fora = (lexema) => `"${lexema}" só vale dentro de um "rame_rame" ou "arrodear"`;
  assertErro("abrir_o_gas;", `Vixe! Linha 1, coluna 1: ${fora("abrir_o_gas")}`);
  assertErro(
    "se_ligue (rebocado) {\n  { deu_reverterio; }\n}",
    `Vixe! Linha 2, coluna 5: ${fora("deu_reverterio")}`,
  );
  assertErro(
    "rame_rame (culhuda) {}\nabrir_o_gas;",
    `Vixe! Linha 2, coluna 1: ${fora("abrir_o_gas")}`,
  );
});

test("abrir_o_gas e deu_reverterio valem em blocos dentro da repetição", () => {
  assert.equal(
    saida("rame_rame (rebocado) {\n  { se_ligue (rebocado) { se_amostrar(1); abrir_o_gas; } }\n}"),
    "1\n",
  );
});

test("abrir_o_gas e deu_reverterio precisam de ;", () => {
  assertErro("rame_rame (rebocado) { abrir_o_gas }", 'Vixe! Linha 1, coluna 35: esperava ";"');
});

test("arrodear vira for com inicialização, condição e atualização", () => {
  const fonte = "por_vida n = 3;\narrodear (bahea i = 0; i < n; i++) {\n  se_amostrar(i);\n}";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\nconst n = 3;\nfor (let i = 0; i < n; i++) {\n  console.log(i);\n}\n',
  );
  assert.equal(saida(fonte), "0\n1\n2\n");
});

test("as três partes do arrodear podem ficar vazias", () => {
  const fonte =
    "bahea i = 0;\n" +
    "arrodear (;;) {\n" +
    "  i += 1;\n" +
    "  se_ligue (i % 2 == 0) { deu_reverterio; }\n" +
    "  se_ligue (i > 5) { abrir_o_gas; }\n" +
    "  se_amostrar(i);\n" +
    "}\n" +
    "arrodear (; i > 0;) { i -= 3; }\n" +
    "se_amostrar(i);";
  assert.equal(
    gerado(fonte)
      .split("\n")
      .filter((linha) => linha.startsWith("for"))
      .join("\n"),
    "for (;;) {\nfor (; i > 0;) {",
  );
  assert.equal(saida(fonte), "1\n3\n5\n-2\n");
});

test("a inicialização do arrodear pode ser uma expressão", () => {
  const fonte = "bahea i;\narrodear (i = 3; i > 0; i--) {}\nse_amostrar(i);";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\nlet i;\nfor (i = 3; i > 0; i--) {}\nconsole.log(i);\n',
  );
  assert.equal(saida(fonte), "0\n");
});

test("o bloco do arrodear pode declarar de novo o nome da inicialização", () => {
  assert.equal(
    saida("arrodear (bahea i = 0; i < 2; i++) { por_vida i = 10; se_amostrar(i); }"),
    "10\n10\n",
  );
});

test("arrodear com por_vida na inicialização é erro de atribuição a constante", () => {
  assertErro(
    "bahea n = 3;\narrodear (por_vida i = 0; i < n; i++) {}",
    'Vixe! Linha 2, coluna 34: "i" é constante (por_vida) e não pode receber atribuição',
  );
});

test("a inicialização do arrodear segue as regras de declaração", () => {
  assertErro(
    "arrodear (bahea console = 1;;) {}",
    'Vixe! Linha 1, coluna 17: "console" é usado pelo JavaScript gerado e não pode ser declarado',
  );
  assertErro(
    "arrodear (por_vida i;;) {}",
    'Vixe! Linha 1, coluna 21: "por_vida" precisa de um valor: esperava "="',
  );
});

test("rame_rame ou arrodear sem bloco entre { } é erro, mesmo com um comando só", () => {
  assertErro(
    "rame_rame (culhuda) se_amostrar(1);",
    'Vixe! Linha 1, coluna 21: "rame_rame" precisa de um bloco entre { }',
  );
  assertErro(
    "arrodear (;;) abrir_o_gas;",
    'Vixe! Linha 1, coluna 15: "arrodear" precisa de um bloco entre { }',
  );
});

test("as partes do rame_rame e do arrodear ficam entre parênteses", () => {
  assertErro("rame_rame rebocado {}", 'Vixe! Linha 1, coluna 11: esperava "("');
  assertErro("rame_rame () {}", "Vixe! Linha 1, coluna 12: esperava uma expressão");
  assertErro("arrodear (;) {}", "Vixe! Linha 1, coluna 12: esperava uma expressão");
  assertErro("arrodear (bahea i = 0; i < 2) {}", 'Vixe! Linha 1, coluna 29: esperava ";"');
});
