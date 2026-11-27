import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, saida } from "./auxiliares.js";

test("comentários de linha e de bloco são ignorados, inclusive com acentos", () => {
  const fonte = [
    "// Programa de boas-vindas, ô xente!",
    "se_amostrar(1); // depois do comando",
    "/* comentário de bloco",
    "   em várias linhas, com ç e ã */",
    "se_amostrar(/* no meio */ 2, 3);",
    "/**/se_amostrar(4);/* sem espaço */",
    "// no fim do arquivo, sem quebra de linha",
  ].join("\n");
  assert.equal(saida(fonte), "1\n2 3\n4\n");
});

test("// e /* dentro de strings não são comentários", () => {
  assert.equal(saida('se_amostrar("// não", "/* também não */");'), "// não /* também não */\n");
});

test("comentário de bloco sem fechamento é erro na posição em que começa", () => {
  assertErro(
    "se_amostrar(1);\n  /* esqueci de fechar\nse_amostrar(2);",
    "Vixe! Linha 2, coluna 3: comentário de bloco sem fechamento",
  );
  assertErro("/* quase */ /* * /", "Vixe! Linha 1, coluna 13: comentário de bloco sem fechamento");
});
