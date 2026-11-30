import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

const ALVO = "tem que ser um nome, um índice ou um membro";

test("blocos abrem um escopo e viram blocos indentados", () => {
  assert.equal(
    gerado("bahea x = 1;\n{\n  bahea x = 2;\n  { }\n}"),
    '"use strict";\n\nlet x = 1;\n{\n  let x = 2;\n  {}\n}\n',
  );
  assert.equal(saida("bahea x = 1;\n{ bahea x = 2; se_amostrar(x); }\nse_amostrar(x);"), "2\n1\n");
  assertErro("{ bahea x = 1;", 'Vixe! Linha 1, coluna 15: esperava "}"');
});

test("alvo de atribuição que não é nome, índice ou membro é erro", () => {
  assertErro("bahea x;\n1 = x;", `Vixe! Linha 2, coluna 1: alvo de atribuição ${ALVO}`);
  assertErro("bahea a;\na + 1 += 2;", `Vixe! Linha 2, coluna 1: alvo de atribuição ${ALVO}`);
  assertErro(
    "bahea a;\nbahea b;\nb = a.f() = 1;",
    `Vixe! Linha 3, coluna 5: alvo de atribuição ${ALVO}`,
  );
});

test("alvo de ++ ou -- que não é nome, índice ou membro é erro", () => {
  assertErro("se_amostrar(1++);", `Vixe! Linha 1, coluna 13: alvo de "++" ${ALVO}`);
  assertErro("bahea a;\n  (a + 1)--;", `Vixe! Linha 2, coluna 3: alvo de "--" ${ALVO}`);
});

test("nome, índice e membro, mesmo entre parênteses, podem ser alvo", () => {
  assert.equal(
    gerado("bahea o;\no.a = 1;\no[0] += 2;\no.b.c++;\n(o) = 3;\n(o)--;"),
    '"use strict";\n\nlet o;\no.a = 1;\no[0] += 2;\no.b.c++;\n(o) = 3;\n(o)--;\n',
  );
});

test("atribuir a uma constante é erro", () => {
  const descricao = '"y" é constante (por_vida) e não pode receber atribuição';
  assertErro("por_vida y = 1;\ny = 2;", `Vixe! Linha 2, coluna 1: ${descricao}`);
  assertErro("por_vida y = 1;\n{ y += 2; }", `Vixe! Linha 2, coluna 3: ${descricao}`);
  assertErro("por_vida y = 1;\nse_amostrar(y++);", `Vixe! Linha 2, coluna 13: ${descricao}`);
  assertErro("por_vida y = 1;\n(y)--;", `Vixe! Linha 2, coluna 2: ${descricao}`);
});

test("uma variável bahea com o mesmo nome num bloco interno pode receber atribuição", () => {
  assert.equal(
    saida("por_vida y = 1;\n{ bahea y = 2; y = 3; se_amostrar(y); }\nse_amostrar(y);"),
    "3\n1\n",
  );
  assertErro(
    "bahea y = 1;\n{ por_vida y = 2; { y = 3; } }\ny = 4;",
    'Vixe! Linha 2, coluna 21: "y" é constante (por_vida) e não pode receber atribuição',
  );
});

test("declarar o mesmo nome duas vezes no mesmo escopo é erro", () => {
  assertErro("bahea x;\nbahea x;", 'Vixe! Linha 2, coluna 7: "x" já foi declarado neste escopo');
  assertErro(
    "bahea x;\npor_vida x = 1;",
    'Vixe! Linha 2, coluna 10: "x" já foi declarado neste escopo',
  );
  assertErro(
    "{ por_vida x = 1; bahea x; }",
    'Vixe! Linha 1, coluna 25: "x" já foi declarado neste escopo',
  );
});

test("declarar de novo num bloco interno vale", () => {
  assert.equal(
    saida("bahea x = 1;\n{ por_vida x = 2; { bahea x = 3; } se_amostrar(x); }\nse_amostrar(x);"),
    "2\n1\n",
  );
});

test("declarar console ou process é erro", () => {
  assertErro(
    "bahea console = 1;",
    'Vixe! Linha 1, coluna 7: "console" é usado pelo JavaScript gerado e não pode ser declarado',
  );
  assertErro(
    "{ por_vida process = 1; }",
    'Vixe! Linha 1, coluna 12: "process" é usado pelo JavaScript gerado e não pode ser declarado',
  );
});

test("atribuir a console ou process é erro, mas usar console.log(x) vale", () => {
  assertErro(
    "console = 1;",
    'Vixe! Linha 1, coluna 1: "console" é usado pelo JavaScript gerado e não pode receber atribuição',
  );
  assertErro(
    "process++;",
    'Vixe! Linha 1, coluna 1: "process" é usado pelo JavaScript gerado e não pode receber atribuição',
  );
  assert.equal(saida('bahea x = "oxe";\nconsole.log(x);'), "oxe\n");
});
