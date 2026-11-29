import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

// Escreve cada expressão com se_amostrar e devolve as linhas escritas.
function valores(...expressoes) {
  return saida(expressoes.map((expressao) => `se_amostrar(${expressao});`).join("\n"))
    .trimEnd()
    .split("\n");
}

test("operadores aritméticos seguem a precedência do JavaScript", () => {
  assert.deepEqual(valores("1 + 2 * 3", "(1 + 2) * 3", "17 % 5 * 2", "2 * 3 % 4", "7 - 6 / 2"), [
    "7",
    "9",
    "4",
    "2",
    "4",
  ]);
});

test("operadores binários associam à esquerda", () => {
  assert.deepEqual(
    valores("10 - 4 - 3", "100 / 10 / 5", "3 > 2 > 1", '"a" + 1 + 2', '1 + 2 + "a"'),
    ["3", "2", "false", "a12", "3a"],
  );
});

test("comparações e igualdades dão os mesmos resultados que no JavaScript", () => {
  assert.deepEqual(
    valores(
      '1 == "1"',
      '1 === "1"',
      '1 != "1"',
      '1 !== "1"',
      "1 + 2 < 4",
      "2 <= 2",
      "1 >= 2",
      "1 < 2 == rebocado",
    ),
    ["true", "false", "false", "true", "true", "true", "false", "true"],
  );
});

test("operadores lógicos: ! antes de &&, && antes de ||", () => {
  assert.deepEqual(
    valores(
      "culhuda || rebocado && culhuda",
      "!rebocado == culhuda",
      "!!vazio",
      '0 || "oxe"',
      "1 && 2",
    ),
    ["false", "true", "false", "oxe", "2"],
  );
});

test("menos unário", () => {
  assert.deepEqual(valores("-2 * 3", "- -2", "-(1 + 2)", "1 - -1", "-!culhuda"), [
    "-6",
    "2",
    "-3",
    "2",
    "-1",
  ]);
});

test("as expressões viram o mesmo texto em JavaScript, com os parênteses do programa", () => {
  assert.equal(
    gerado("bahea x = -(1 + 2) * 3 - - -x;\nbahea y = !(rebocado && culhuda) || vazio;"),
    '"use strict";\n\nlet x = -(1 + 2) * 3 - - -x;\nlet y = !(true && false) || null;\n',
  );
});

test("parêntese sem fechamento e operador sem operando são erro", () => {
  assertErro("bahea x = (1 + 2;", 'Vixe! Linha 1, coluna 17: esperava ")"');
  assertErro("se_amostrar(1 +);", "Vixe! Linha 1, coluna 16: esperava uma expressão");
});

test("atribuição é um comando e associa à direita", () => {
  assert.equal(saida("bahea a;\nbahea b;\na = b = 1;\nse_amostrar(a, b);"), "1 1\n");
  assert.equal(gerado("bahea a;\na = 1 + 2;"), '"use strict";\n\nlet a;\na = 1 + 2;\n');
});

test("atribuições compostas", () => {
  assert.equal(
    saida(
      "bahea x = 10;\nx += 5;\nse_amostrar(x);\nx -= 3;\nse_amostrar(x);\nx *= 2;\nse_amostrar(x);\nx /= 4;\nse_amostrar(x);\nx %= 4;\nse_amostrar(x);",
    ),
    "15\n12\n24\n6\n2\n",
  );
  assert.equal(saida('bahea s = "oxe";\ns += ", painho";\nse_amostrar(s);'), "oxe, painho\n");
});

test("atribuição tem a menor precedência e devolve o valor atribuído", () => {
  assert.equal(
    saida("bahea a;\nbahea b = 2;\nse_amostrar(a = b + 1 * 2, a);\nb += a = 1;\nse_amostrar(b);"),
    "4 4\n3\n",
  );
});

test("++ e -- pós-fixos devolvem o valor antigo", () => {
  assert.equal(
    saida("bahea i = 1;\nse_amostrar(i++, i, i--, i);\ni++;\ni++;\nse_amostrar(i);"),
    "1 2 2 1\n3\n",
  );
  assert.equal(gerado("bahea i = 0;\ni++;\ni--;"), '"use strict";\n\nlet i = 0;\ni++;\ni--;\n');
  assert.equal(saida("bahea i = 1;\nse_amostrar(i++ + 1, -i--, i);"), "2 -2 1\n");
});

test("chamadas, índices e membros, como console.log(x)", () => {
  assert.equal(saida("bahea x = 2;\nconsole.log(x * 3);"), "6\n");
  assert.equal(
    saida('bahea s = "oxe";\nse_amostrar(s.length, s[0], s.toUpperCase(), s.slice(1)[0]);'),
    "3 o OXE x\n",
  );
  assert.equal(gerado('console.log("a"[0]);'), '"use strict";\n\nconsole.log("a"[0]);\n');
});

test("membro de um número inteiro gera JavaScript que carrega", () => {
  assert.equal(
    saida("se_amostrar(10 .toString(2), 1.5.toFixed(2), (7).toString());"),
    "1010 1.50 7\n",
  );
});
