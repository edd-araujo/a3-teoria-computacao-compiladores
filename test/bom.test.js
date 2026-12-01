import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado } from "./auxiliares.js";

// U+FEFF: o BOM que alguns editores salvam no início de arquivos "UTF-8 com BOM".
const BOM = "\uFEFF";

test("BOM no início do arquivo é ignorado", () => {
  assert.equal(gerado(BOM + "se_amostrar(1);"), gerado("se_amostrar(1);"));
});

test("o BOM não conta coluna: o primeiro caractere depois dele é linha 1, coluna 1", () => {
  assertErro(BOM + "@", 'Vixe! Linha 1, coluna 1: caractere "@" não pertence à linguagem');
  assertErro(
    BOM + "se_amostrar(1);\n  @",
    'Vixe! Linha 2, coluna 3: caractere "@" não pertence à linguagem',
  );
});

test("U+FEFF fora do início do arquivo é erro de caractere fora do ASCII", () => {
  const descricao =
    "caractere U+FEFF fora do ASCII só pode aparecer dentro de strings e comentários";
  assertErro("se_amostrar(1);" + BOM, `Vixe! Linha 1, coluna 16: ${descricao}`);
  assertErro(BOM + BOM + "se_amostrar(1);", `Vixe! Linha 1, coluna 1: ${descricao}`);
  assertErro("se_amostrar(1);\n" + BOM, `Vixe! Linha 2, coluna 1: ${descricao}`);
});
