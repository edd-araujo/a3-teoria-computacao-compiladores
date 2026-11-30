import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErroJSON, json } from "./auxiliares.js";

test("objeto com lista e lexemas vira JSON padrão formatado", () => {
  const fonte = '{"nome": "Ed", "notas": [10, -2.5], "ativo": rebocado, "x": culhuda, "y": vazio}';
  assert.equal(
    json(fonte),
    [
      "{",
      '  "nome": "Ed",',
      '  "notas": [',
      "    10,",
      "    -2.5",
      "  ],",
      '  "ativo": true,',
      '  "x": false,',
      '  "y": null',
      "}",
      "",
    ].join("\n"),
  );
});

test("qualquer JSON válido, com os lexemas no lugar de true, false e null, vira o mesmo valor", () => {
  const original = String.raw`{
    "numeros": [0, -0, 42, -7, 3.14, -0.5, 1e3, 2.5E-4, 1e+2, -10E2, 1e400],
    "strings": ["", "Colé, véi 😀", "\" \\ \/ \b \f \n \r \t", "\u00e9\u00C9\uD83D\uDE00\ud800"],
    "literais": [true, false, null],
    "vazios": [{}, [], [[]], {"a": {}}],
    "fundo": [[[[[[{"b": [[{"c": [true]}]]}]]]]]],
    "": "chave vazia",
    "__proto__": {"x": 1},
    "repetida": 1,
    "repetida": 2
  }`;
  const fonte = original
    .replaceAll("true", "rebocado")
    .replaceAll("false", "culhuda")
    .replaceAll("null", "vazio");
  assert.deepEqual(JSON.parse(json(fonte)), JSON.parse(original));
});

test("o arquivo pode ter um valor que não é objeto nem lista", () => {
  for (const [fonte, valor] of [
    ['"só uma string"', "só uma string"],
    ["-1.5e2", -150],
    ["rebocado", true],
    ["culhuda", false],
    ["vazio", null],
    ["  \r\n[ ]\n", []],
  ]) {
    assert.deepEqual(JSON.parse(json(fonte)), valor);
  }
});

test("lista e objeto vazios ficam numa linha só", () => {
  assert.equal(json('{"a": [], "b": {}}'), '{\n  "a": [],\n  "b": {}\n}\n');
});

const SO_VALORES = "arquivos .bnl.json só aceitam valores fixos";

test("nomes, chamadas e lexemas de programa são erro", () => {
  assertErroJSON('{"a": x}', `Vixe! Linha 1, coluna 7: "x" é um nome; ${SO_VALORES}`);
  assertErroJSON("[1,\n  f(2)]", `Vixe! Linha 2, coluna 3: "f" é um nome; ${SO_VALORES}`);
  assertErroJSON(
    "[bahea]",
    `Vixe! Linha 1, coluna 2: "bahea" é um lexema de programa; ${SO_VALORES}`,
  );
});

test("operações são erro", () => {
  assertErroJSON("[1 + 2]", `Vixe! Linha 1, coluna 4: "+" não é do JSON; ${SO_VALORES}`);
  assertErroJSON("1 * 2", `Vixe! Linha 1, coluna 3: "*" não é do JSON; ${SO_VALORES}`);
  assertErroJSON('{"a": !rebocado}', `Vixe! Linha 1, coluna 7: "!" não é do JSON; ${SO_VALORES}`);
  assertErroJSON("[(1)]", `Vixe! Linha 1, coluna 2: "(" não é do JSON; ${SO_VALORES}`);
  assertErroJSON("[1](0)", `Vixe! Linha 1, coluna 4: "(" não é do JSON; ${SO_VALORES}`);
  assertErroJSON("--1", `Vixe! Linha 1, coluna 1: "--" não é do JSON; ${SO_VALORES}`);
  assertErroJSON("- x", 'Vixe! Linha 1, coluna 3: esperava um número depois do "-"');
});

test("comentários são erro", () => {
  const descricao = "comentários não valem em arquivo .bnl.json";
  assertErroJSON("// dados\n[1]", `Vixe! Linha 1, coluna 1: ${descricao}`);
  assertErroJSON("[1, /* dois */ 2]", `Vixe! Linha 1, coluna 5: ${descricao}`);
});

test("strings e chaves entre aspas simples são erro", () => {
  const descricao = "strings em arquivo .bnl.json usam aspas duplas";
  assertErroJSON("['Colé']", `Vixe! Linha 1, coluna 2: ${descricao}`);
  assertErroJSON("{'a': 1}", `Vixe! Linha 1, coluna 2: ${descricao}`);
});

test("chave de objeto sem aspas é erro", () => {
  const descricao = "a chave do objeto tem que ser uma string entre aspas duplas";
  assertErroJSON('{"a": 1, b: 2}', `Vixe! Linha 1, coluna 10: ${descricao}`);
  assertErroJSON("{1: 2}", `Vixe! Linha 1, coluna 2: ${descricao}`);
  assertErroJSON('{"a" 1}', 'Vixe! Linha 1, coluna 6: esperava ":"');
});

test("número com zero à esquerda é erro", () => {
  assertErroJSON("[1, 007]", "Vixe! Linha 1, coluna 5: número com zero à esquerda");
});

test("mais de um valor no arquivo é erro", () => {
  const descricao = "o arquivo .bnl.json tem um valor só";
  assertErroJSON("1 2", `Vixe! Linha 1, coluna 3: ${descricao}`);
  assertErroJSON('{}\n["a"]', `Vixe! Linha 2, coluna 1: ${descricao}`);
  assertErroJSON("[1], [2]", "Vixe! Linha 1, coluna 4: esperava o fim do arquivo");
});

test("arquivo vazio, vírgula sobrando e lista sem fechamento são erro", () => {
  assertErroJSON("  \n", "Vixe! Linha 2, coluna 1: esperava uma expressão");
  assertErroJSON("[1,]", "Vixe! Linha 1, coluna 4: esperava uma expressão");
  assertErroJSON(
    '{"a": 1,}',
    "Vixe! Linha 1, coluna 9: " + "a chave do objeto tem que ser uma string entre aspas duplas",
  );
  assertErroJSON("[1 2]", 'Vixe! Linha 1, coluna 4: esperava "," ou "]"');
  assertErroJSON('{"a": 1 "b": 2}', 'Vixe! Linha 1, coluna 9: esperava "," ou "}"');
  assertErroJSON("[1", 'Vixe! Linha 1, coluna 3: esperava "," ou "]"');
});

test("o BOM no início do arquivo é ignorado e não conta coluna", () => {
  assert.equal(json("\uFEFF[1]"), json("[1]"));
  assertErroJSON("\uFEFF[@]", 'Vixe! Linha 1, coluna 2: caractere "@" não pertence à linguagem');
  assertErroJSON(
    "[1]\uFEFF",
    'Vixe! Linha 1, coluna 4: caractere "\uFEFF" fora do ASCII só pode aparecer dentro de strings e comentários',
  );
});

test('o "-" de um número negativo vem colado no número, como no JSON', () => {
  const descricao = 'o "-" precisa vir colado no número';
  assertErroJSON("[- 1]", `Vixe! Linha 1, coluna 2: ${descricao}`);
  assertErroJSON(["-", "1"].join("\n"), `Vixe! Linha 1, coluna 1: ${descricao}`);
});

test("listas e objetos aninhados até 300 níveis; mais fundo é erro, não estouro de pilha", () => {
  const aninhado = (niveis) => "[".repeat(niveis) + "]".repeat(niveis);
  let esperado = [];
  for (let n = 1; n < 300; n++) esperado = [esperado];
  assert.deepEqual(JSON.parse(json(aninhado(300))), esperado);
  assertErroJSON(
    ["", " " + aninhado(5000)].join("\n"),
    "Vixe! Linha 2, coluna 302: lista ou objeto aninhado em mais de 300 níveis",
  );
  assertErroJSON(
    '{"a": '.repeat(1001) + "1" + "}".repeat(1001),
    "Vixe! Linha 1, coluna 1801: lista ou objeto aninhado em mais de 300 níveis",
  );
});

test("o escape de aspas simples do baianol# não existe no JSON e é erro", () => {
  const descricao = String.raw`escape "\'" não existe no JSON; escreva só "'"`;
  assertErroJSON(String.raw`{"a": "Colé, \'véi\'"}`, `Vixe! Linha 1, coluna 14: ${descricao}`);
  assertErroJSON(String.raw`["\\", "\\\'"]`, `Vixe! Linha 1, coluna 11: ${descricao}`);
  assert.deepEqual(JSON.parse(json(String.raw`["\\'"]`)), [String.raw`\'`]);
});

test("caractere de controle cru dentro de uma string é erro", () => {
  const tab = String.fromCharCode(9);
  const descricao = String.raw`no JSON, use um escape como "\t"`;
  assertErroJSON(
    `["ok",\n "a${tab}b"]`,
    `Vixe! Linha 2, coluna 4: caractere de controle U+0009 cru dentro da string; ${descricao}`,
  );
  assertErroJSON(
    `{"x${String.fromCharCode(1)}": 1}`,
    `Vixe! Linha 1, coluna 4: caractere de controle U+0001 cru dentro da string; ${descricao}`,
  );
});

test("índice e subtração depois de um valor são erro", () => {
  assertErroJSON("[1][0]", "Vixe! Linha 1, coluna 4: o arquivo .bnl.json tem um valor só");
  assertErroJSON("[1 [2]]", 'Vixe! Linha 1, coluna 4: esperava "," ou "]"');
  assertErroJSON('{"a" [1]}', 'Vixe! Linha 1, coluna 6: esperava ":"');
  assertErroJSON(
    "[1 -2]",
    'Vixe! Linha 1, coluna 4: "-" depois de um valor é uma operação; arquivos .bnl.json só aceitam valores fixos',
  );
});
