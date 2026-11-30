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
