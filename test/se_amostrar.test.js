import { test } from "node:test";
import assert from "node:assert/strict";
import { gerado, saida } from "./auxiliares.js";

test("se_amostrar escreve vários valores, como o console.log", () => {
  assert.equal(saida('se_amostrar("Colé,", 1, 2.5);'), "Colé, 1 2.5\n");
});

test("se_amostrar sem argumentos escreve uma linha vazia", () => {
  assert.equal(saida("se_amostrar();"), "\n");
});

test("o JavaScript gerado começa com use strict e troca se_amostrar por console.log", () => {
  assert.equal(
    gerado('se_amostrar("Colé,", 1, 2.5);\nse_amostrar();'),
    '"use strict";\n\nconsole.log("Colé,", 1, 2.5);\nconsole.log();\n',
  );
});

test("programa vazio gera só o use strict", () => {
  assert.equal(gerado(""), '"use strict";\n');
});
