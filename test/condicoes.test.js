import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

// Programa que escreve qual ramo da condição executou para o valor de x.
const ramos = (x) =>
  `bahea x = ${x};\n` +
  'se_ligue (x > 10) { se_amostrar("grande"); }\n' +
  'aonde se_ligue (x > 5) { se_amostrar("médio"); }\n' +
  'aonde { se_amostrar("pequeno"); }';

test("se_ligue, aonde se_ligue e aonde viram if, else if e else", () => {
  assert.equal(
    gerado(ramos(1)),
    '"use strict";\n\n' +
      "let x = 1;\n" +
      "if (x > 10) {\n" +
      '  console.log("grande");\n' +
      "} else if (x > 5) {\n" +
      '  console.log("médio");\n' +
      "} else {\n" +
      '  console.log("pequeno");\n' +
      "}\n",
  );
});

test("a condição executa o ramo certo", () => {
  assert.equal(saida(ramos(11)), "grande\n");
  assert.equal(saida(ramos(6)), "médio\n");
  assert.equal(saida(ramos(5)), "pequeno\n");
});

test("vários aonde se_ligue encadeados", () => {
  const nota = (n) =>
    `bahea n = ${n};\n` +
    'se_ligue (n >= 9) { se_amostrar("A"); }\n' +
    'aonde se_ligue (n >= 7) { se_amostrar("B"); }\n' +
    'aonde se_ligue (n >= 5) { se_amostrar("C"); }\n' +
    'aonde se_ligue (n >= 3) { se_amostrar("D"); }\n' +
    'aonde { se_amostrar("E"); }';
  assert.deepEqual(
    [10, 8, 5, 3, 0].map((n) => saida(nota(n))),
    ["A\n", "B\n", "C\n", "D\n", "E\n"],
  );
});

test("aonde se_ligue são dois lexemas e podem estar em linhas diferentes", () => {
  assert.equal(
    saida(
      "bahea x = 2;\nse_ligue (x == 1) {\n  se_amostrar(1);\n} aonde\n/* comentário */ se_ligue (x == 2) {\n  se_amostrar(2);\n}",
    ),
    "2\n",
  );
});

test("se_ligue sem aonde só executa o bloco quando a condição vale", () => {
  assert.equal(saida('se_ligue (culhuda) { se_amostrar("não"); }\nse_amostrar("fim");'), "fim\n");
  assert.equal(saida("se_ligue (1 < 2 && rebocado) { se_amostrar(1); se_amostrar(2); }"), "1\n2\n");
});

test("condições aninhadas e blocos vazios são indentados", () => {
  assert.equal(
    gerado("se_ligue (rebocado) {\n  se_ligue (culhuda) {} aonde { bahea y = 1; }\n} aonde {}"),
    '"use strict";\n\n' +
      "if (true) {\n" +
      "  if (false) {} else {\n" +
      "    let y = 1;\n" +
      "  }\n" +
      "} else {}\n",
  );
});

test("o exemplo de derivação de docs/gramatica.md", () => {
  const exemplo = "se_ligue (x > 1) { se_amostrar(x); }";
  assert.equal(
    gerado(`bahea x = 2;\n${exemplo}`),
    '"use strict";\n\nlet x = 2;\nif (x > 1) {\n  console.log(x);\n}\n',
  );
  assert.equal(saida(`bahea x = 2;\n${exemplo}`), "2\n");
  assert.equal(saida(`bahea x = 1;\n${exemplo}`), "");
});

test("blocos soltos funcionam como comando", () => {
  assert.equal(saida("{ se_amostrar(1); { se_amostrar(2); } }\n{}\nse_amostrar(3);"), "1\n2\n3\n");
});

test("cada ramo é um bloco com escopo próprio", () => {
  assert.equal(
    saida(
      "por_vida x = 1;\nse_ligue (rebocado) { bahea x = 2; x = 3; se_amostrar(x); } aonde { bahea x; }\nse_amostrar(x);",
    ),
    "3\n1\n",
  );
  assertErro(
    "por_vida x = 1;\nse_ligue (rebocado) {} aonde { x = 2; }",
    'Vixe! Linha 2, coluna 32: "x" é constante (por_vida) e não pode receber atribuição',
  );
});

test("se_ligue ou aonde sem bloco entre { } é erro, mesmo com um comando só", () => {
  assertErro(
    "se_ligue (rebocado) se_amostrar(1);",
    'Vixe! Linha 1, coluna 21: "se_ligue" precisa de um bloco entre { }',
  );
  assertErro(
    "se_ligue (rebocado) {} aonde se_amostrar(1);",
    'Vixe! Linha 1, coluna 30: "aonde" precisa de um bloco entre { } ou de "se_ligue"',
  );
  assertErro(
    "se_ligue (rebocado) {}\naonde\n  se_ligue (culhuda) bahea x;",
    'Vixe! Linha 3, coluna 22: "se_ligue" precisa de um bloco entre { }',
  );
});

test("a condição do se_ligue fica entre parênteses", () => {
  assertErro("se_ligue rebocado {}", 'Vixe! Linha 1, coluna 10: esperava "("');
  assertErro("se_ligue (rebocado {}", 'Vixe! Linha 1, coluna 20: esperava ")"');
  assertErro("se_ligue () {}", "Vixe! Linha 1, coluna 11: esperava uma expressão");
});

test("aonde sem se_ligue antes é erro", () => {
  const descricao = '"aonde" precisa vir logo depois do bloco de um "se_ligue"';
  assertErro("aonde {}", `Vixe! Linha 1, coluna 1: ${descricao}`);
  assertErro(
    "se_ligue (rebocado) {}\nse_amostrar(1);\naonde {}",
    `Vixe! Linha 3, coluna 1: ${descricao}`,
  );
  assertErro("se_ligue (rebocado) {} aonde {} aonde {}", `Vixe! Linha 1, coluna 33: ${descricao}`);
});
