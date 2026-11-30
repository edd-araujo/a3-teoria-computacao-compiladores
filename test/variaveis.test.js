import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

test("bahea com valor vira let e a variável pode ser usada", () => {
  assert.equal(gerado("bahea x = 1;"), '"use strict";\n\nlet x = 1;\n');
  assert.equal(saida("bahea x = 1;\nse_amostrar(x);"), "1\n");
});

test("bahea sem valor vira let sem valor", () => {
  assert.equal(gerado("bahea x;"), '"use strict";\n\nlet x;\n');
  assert.equal(saida("bahea x;\nse_amostrar(x);"), "undefined\n");
});

test("por_vida vira const", () => {
  assert.equal(gerado('por_vida y = "oxe";'), '"use strict";\n\nconst y = "oxe";\n');
  assert.equal(saida("por_vida y = 2;\nse_amostrar(y);"), "2\n");
});

test("por_vida sem valor é erro", () => {
  assertErro(
    "por_vida y;",
    'Vixe! Linha 1, coluna 11: "por_vida" precisa de um valor: esperava "="',
  );
});

test("declaração sem nome é erro", () => {
  assertErro("bahea = 1;", "Vixe! Linha 1, coluna 7: esperava um nome");
  assertErro("bahea 1 = 1;", "Vixe! Linha 1, coluna 7: esperava um nome");
});

test("nomes seguem a regra ASCII: letras, dígitos, _ e $, sem começar com dígito", () => {
  assert.equal(
    saida("bahea _a$1 = 1;\nbahea $ = 2;\nbahea A_b = 3;\nse_amostrar(_a$1, $, A_b);"),
    "1 2 3\n",
  );
  assertErro("bahea 1a = 1;", "Vixe! Linha 1, coluna 7: esperava um nome");
});

test("rebocado, culhuda e vazio viram true, false e null", () => {
  assert.equal(
    gerado("se_amostrar(rebocado, culhuda, vazio);"),
    '"use strict";\n\nconsole.log(true, false, null);\n',
  );
  assert.equal(saida("bahea x = vazio;\nse_amostrar(rebocado, culhuda, x);"), "true false null\n");
});
