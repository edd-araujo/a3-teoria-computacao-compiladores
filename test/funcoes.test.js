import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

const ERRO_ANONIMA =
  'o baianol# não tem função anônima: o "armengue" precisa de um nome, como em "armengue soma(a, b) { ... }"';
const jaDeclarado = (nome) => `"${nome}" já foi declarado neste escopo`;

test("armengue vira function e receba vira return", () => {
  const fonte = "armengue soma(a, b) { receba a + b; }\nse_amostrar(soma(2, 3));";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\nfunction soma(a, b) {\n  return a + b;\n}\nconsole.log(soma(2, 3));\n',
  );
  assert.equal(saida(fonte), "5\n");
});

test("receba sem valor vira return;", () => {
  const fonte = "armengue nada() { receba; }\nse_amostrar(nada());";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\nfunction nada() {\n  return;\n}\nconsole.log(nada());\n',
  );
  assert.equal(saida(fonte), "undefined\n");
});

test("funções com zero ou mais parâmetros e chamadas com zero ou mais argumentos", () => {
  const fonte =
    "armengue vazia() {}\n" +
    'armengue ola() { se_amostrar("Colé"); }\n' +
    "armengue tres(a, b, c) { receba [a, b, c]; }\n" +
    "vazia();\n" +
    "ola();\n" +
    "se_amostrar(tres(1, 2, 3));\n" +
    "se_amostrar(tres(1));";
  assert.match(gerado(fonte), /^function vazia\(\) \{\}$/m);
  assert.equal(saida(fonte), "Colé\n[ 1, 2, 3 ]\n[ 1, undefined, undefined ]\n");
});

test("recursão: o fatorial", () => {
  const fonte =
    "armengue fatorial(n) {\n" +
    "  se_ligue (n <= 1) {\n" +
    "    receba 1;\n" +
    "  } aonde {\n" +
    "    receba n * fatorial(n - 1);\n" +
    "  }\n" +
    "}\n" +
    "arrodear (bahea i = 0; i < 6; i++) {\n" +
    "  se_ligue (i == 4) { abrir_o_gas; }\n" +
    "  se_amostrar(i, fatorial(i));\n" +
    "}";
  assert.equal(
    gerado(fonte),
    '"use strict";\n\n' +
      "function fatorial(n) {\n" +
      "  if (n <= 1) {\n" +
      "    return 1;\n" +
      "  } else {\n" +
      "    return n * fatorial(n - 1);\n" +
      "  }\n" +
      "}\n" +
      "for (let i = 0; i < 6; i++) {\n" +
      "  if (i == 4) {\n" +
      "    break;\n" +
      "  }\n" +
      "  console.log(i, fatorial(i));\n" +
      "}\n",
  );
  assert.equal(saida(fonte), "0 1\n1 1\n2 2\n3 6\n");
});

test("uma função pode ser passada como argumento e chamada dentro de outra", () => {
  const fonte =
    "armengue dobro(x) { receba x * 2; }\n" +
    "armengue aplicar(f, valor) { receba f(valor); }\n" +
    "se_amostrar(aplicar(dobro, 21));";
  assert.equal(saida(fonte), "42\n");
});

test("uma função pode ser chamada antes da declaração, como no JavaScript", () => {
  assert.equal(saida("se_amostrar(depois());\narmengue depois() { receba 7; }"), "7\n");
});

test("funções dentro de blocos, de repetições e de outras funções", () => {
  const fonte =
    "armengue contador() {\n" +
    "  bahea total = 0;\n" +
    "  armengue somar(n) { total += n; receba total; }\n" +
    "  receba somar;\n" +
    "}\n" +
    "por_vida somar = contador();\n" +
    "somar(2);\n" +
    "se_amostrar(somar(3));\n" +
    "rame_rame (rebocado) {\n" +
    '  armengue dentro() { receba "no laço"; }\n' +
    "  se_amostrar(dentro());\n" +
    "  abrir_o_gas;\n" +
    "}";
  assert.equal(saida(fonte), "5\nno laço\n");
});

test("receba dentro de repetições e condições do armengue", () => {
  const fonte =
    "armengue primeiroPar(lista) {\n" +
    "  arrodear (bahea i = 0; i < lista.length; i++) {\n" +
    "    se_ligue (lista[i] % 2 == 0) { receba lista[i]; }\n" +
    "  }\n" +
    "  receba vazio;\n" +
    "}\n" +
    "se_amostrar(primeiroPar([3, 5, 8, 10]), primeiroPar([1]));";
  assert.equal(saida(fonte), "8 null\n");
});

test("parâmetros podem receber atribuição e esconder nomes de fora", () => {
  const fonte =
    "por_vida x = 1;\n" +
    "armengue f(x) { x = x + 10; receba x; }\n" +
    "armengue g(a) { { bahea a = 99; } receba a; }\n" +
    "se_amostrar(f(1), g(2), x);";
  assert.equal(saida(fonte), "11 2 1\n");
});

test("receba fora de um armengue é erro", () => {
  const fora = '"receba" só vale dentro de um "armengue"';
  assertErro("receba 1;", `Vixe! Linha 1, coluna 1: ${fora}`);
  assertErro("receba;", `Vixe! Linha 1, coluna 1: ${fora}`);
  assertErro("rame_rame (rebocado) {\n  receba;\n}", `Vixe! Linha 2, coluna 3: ${fora}`);
  assertErro(
    "armengue f() { receba 1; }\nse_ligue (rebocado) { receba 2; }",
    `Vixe! Linha 2, coluna 23: ${fora}`,
  );
});

test("receba precisa de ponto e vírgula", () => {
  assertErro("armengue f() { receba 1 }", 'Vixe! Linha 1, coluna 24: esperava ";"');
  assertErro("armengue f() { receba }", "Vixe! Linha 1, coluna 23: esperava uma expressão");
});

test("armengue sem nome (função anônima) é erro", () => {
  assertErro("armengue (a) { receba a; }", `Vixe! Linha 1, coluna 1: ${ERRO_ANONIMA}`);
  assertErro("armengue () {}", `Vixe! Linha 1, coluna 1: ${ERRO_ANONIMA}`);
  assertErro("bahea f = armengue (a) { receba a; };", `Vixe! Linha 1, coluna 11: ${ERRO_ANONIMA}`);
  assertErro("aplicar(armengue (x) {}, 1);", `Vixe! Linha 1, coluna 9: ${ERRO_ANONIMA}`);
});

test("erros de sintaxe na declaração do armengue", () => {
  assertErro("armengue f {}", 'Vixe! Linha 1, coluna 12: esperava "("');
  assertErro("armengue f(a b) {}", 'Vixe! Linha 1, coluna 14: esperava "," ou ")"');
  assertErro("armengue f(a,) {}", "Vixe! Linha 1, coluna 14: esperava um nome");
  assertErro("armengue f(1) {}", "Vixe! Linha 1, coluna 12: esperava um nome");
  assertErro(
    "armengue f() receba 1;",
    'Vixe! Linha 1, coluna 14: "armengue" precisa de um bloco entre { }',
  );
  assertErro(
    "armengue se_ligue() {}",
    'Vixe! Linha 1, coluna 10: "se_ligue" é um lexema do baianol# e não pode ser usado como nome',
  );
  assertErro(
    "armengue f(bahea) {}",
    'Vixe! Linha 1, coluna 12: "bahea" é um lexema do baianol# e não pode ser usado como nome',
  );
});

test("parâmetros repetidos são erro", () => {
  assertErro("armengue f(a, a) {}", `Vixe! Linha 1, coluna 15: ${jaDeclarado("a")}`);
  assertErro("armengue f(a, b, c, b) {}", `Vixe! Linha 1, coluna 21: ${jaDeclarado("b")}`);
});

test("um parâmetro declarado de novo no corpo do armengue é erro", () => {
  assertErro("armengue f(a) { bahea a = 1; }", `Vixe! Linha 1, coluna 23: ${jaDeclarado("a")}`);
  assertErro("armengue f(a) { armengue a() {} }", `Vixe! Linha 1, coluna 26: ${jaDeclarado("a")}`);
});

test("armengue com o mesmo nome de outra declaração no mesmo escopo é erro", () => {
  assertErro("armengue f() {}\nbahea f;", `Vixe! Linha 2, coluna 7: ${jaDeclarado("f")}`);
  assertErro("bahea f;\narmengue f() {}", `Vixe! Linha 2, coluna 10: ${jaDeclarado("f")}`);
  assertErro("por_vida f = 1;\narmengue f() {}", `Vixe! Linha 2, coluna 10: ${jaDeclarado("f")}`);
  assertErro("armengue f() {}\narmengue f() {}", `Vixe! Linha 2, coluna 10: ${jaDeclarado("f")}`);
  assertErro(
    "{\n  armengue f() {}\n  bahea f = 1;\n}",
    `Vixe! Linha 3, coluna 9: ${jaDeclarado("f")}`,
  );
});

test("o mesmo nome em outro escopo vale", () => {
  const fonte =
    "por_vida f = 1;\n" +
    "{ armengue f() { receba 2; } se_amostrar(f()); }\n" +
    "armengue g() { armengue g() { receba 3; } receba g(); }\n" +
    "se_amostrar(f, g());";
  assert.equal(saida(fonte), "2\n1 3\n");
});

test("abrir_o_gas e deu_reverterio num armengue declarado num laço, sem laço próprio, são erro", () => {
  const fora = (lexema) => `"${lexema}" só vale dentro de um "rame_rame" ou "arrodear"`;
  assertErro(
    "rame_rame (rebocado) { armengue f() { abrir_o_gas; } }",
    `Vixe! Linha 1, coluna 39: ${fora("abrir_o_gas")}`,
  );
  assertErro(
    "arrodear (;;) {\n  armengue f() {\n    se_ligue (rebocado) { deu_reverterio; }\n  }\n}",
    `Vixe! Linha 3, coluna 27: ${fora("deu_reverterio")}`,
  );
  assertErro("armengue f() { abrir_o_gas; }", `Vixe! Linha 1, coluna 16: ${fora("abrir_o_gas")}`);
});

test("abrir_o_gas e deu_reverterio valem num laço dentro do armengue", () => {
  const fonte =
    "armengue contar(n) {\n" +
    "  bahea i = 0;\n" +
    "  rame_rame (rebocado) {\n" +
    "    i++;\n" +
    "    se_ligue (i == 2) { deu_reverterio; }\n" +
    "    se_ligue (i > n) { abrir_o_gas; }\n" +
    "    se_amostrar(i);\n" +
    "  }\n" +
    "}\n" +
    "contar(3);";
  assert.equal(saida(fonte), "1\n3\n");
});

test("armengue e parâmetros não podem se chamar console nem process", () => {
  const usado = (nome) => `"${nome}" é usado pelo JavaScript gerado e não pode ser declarado`;
  assertErro("armengue console() {}", `Vixe! Linha 1, coluna 10: ${usado("console")}`);
  assertErro("armengue process() {}", `Vixe! Linha 1, coluna 10: ${usado("process")}`);
  assertErro("armengue f(process) {}", `Vixe! Linha 1, coluna 12: ${usado("process")}`);
  assertErro("armengue f(a, console) {}", `Vixe! Linha 1, coluna 15: ${usado("console")}`);
});
