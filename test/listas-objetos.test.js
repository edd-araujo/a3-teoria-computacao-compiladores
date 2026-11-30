import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, gerado, saida } from "./auxiliares.js";

// Barra invertida para escrever escapes no código-fonte baianol# dos testes.
const BARRA = String.fromCharCode(92);

test("listas viram arrays do JavaScript e os valores podem ser expressões", () => {
  assert.equal(
    gerado('bahea x = 1;\nbahea lista = [1, x + 1, "três", rebocado, vazio];'),
    '"use strict";\n\nlet x = 1;\nlet lista = [1, x + 1, "três", true, null];\n',
  );
  assert.equal(saida("bahea x = 1;\nse_amostrar([1, x + 1, culhuda]);"), "[ 1, 2, false ]\n");
});

test("objetos viram objetos do JavaScript e os valores podem ser expressões", () => {
  assert.equal(
    gerado('bahea o = {"nome": "Ed", "ok": rebocado, "idade": 20 + 1};'),
    '"use strict";\n\nlet o = {"nome": "Ed", "ok": true, "idade": 20 + 1};\n',
  );
  assert.equal(saida('se_amostrar({"nome": "Ed", "ok": rebocado});'), "{ nome: 'Ed', ok: true }\n");
});

test("listas e objetos vazios e aninhados", () => {
  assert.equal(
    gerado('bahea v = [[], {}, [1, [2]], {"a": {"b": []}}];'),
    '"use strict";\n\nlet v = [[], {}, [1, [2]], {"a": {"b": []}}];\n',
  );
  assert.equal(
    saida(
      'bahea v = [[], {}, [1, [2]], {"a": {"b": [3]}}];\nse_amostrar(v.length, v[2][1][0], v[3].a.b[0], v[0].length);',
    ),
    "4 2 3 0\n",
  );
});

test("a chave de objeto tem que ser uma string entre aspas duplas", () => {
  const descricao = "a chave do objeto tem que ser uma string entre aspas duplas";
  assertErro("bahea o = {nome: 1};", `Vixe! Linha 1, coluna 12: ${descricao}`);
  assertErro("bahea o = {'nome': 1};", `Vixe! Linha 1, coluna 12: ${descricao}`);
  assertErro("bahea o = {1: 1};", `Vixe! Linha 1, coluna 12: ${descricao}`);
  assertErro('bahea o = {"a": 1, b: 2};', `Vixe! Linha 1, coluna 20: ${descricao}`);
});

test("chaves com escapes continuam como no programa", () => {
  const chave = `"${BARRA}u0041"`;
  const programa = `bahea o = {${chave}: 1, "a b": 2};\nse_amostrar(o.A, o["a b"]);`;
  assert.equal(
    gerado(programa),
    `"use strict";\n\nlet o = {${chave}: 1, "a b": 2};\nconsole.log(o.A, o["a b"]);\n`,
  );
  assert.equal(saida(programa), "1 2\n");
});

test("separadores de listas e objetos", () => {
  const chave = "a chave do objeto tem que ser uma string entre aspas duplas";
  assertErro("bahea l = [1 2];", 'Vixe! Linha 1, coluna 14: esperava "," ou "]"');
  assertErro("bahea l = [1,];", "Vixe! Linha 1, coluna 14: esperava uma expressão");
  assertErro("bahea l = [1;", 'Vixe! Linha 1, coluna 13: esperava "," ou "]"');
  assertErro('bahea o = {"a": 1 "b": 2};', 'Vixe! Linha 1, coluna 19: esperava "," ou "}"');
  assertErro('bahea o = {"a" 1};', 'Vixe! Linha 1, coluna 16: esperava ":"');
  assertErro('bahea o = {"a": 1,};', `Vixe! Linha 1, coluna 19: ${chave}`);
});

test("índices, membros e chamadas de métodos encadeados em qualquer ordem", () => {
  const programa =
    'bahea obj = {"itens": [{"nome": "Ed"}, {"nome": "Bia"}]};\n' +
    'obj.itens.push({"nome": "Lu"});\n' +
    'se_amostrar(obj.itens[0].nome, obj["itens"][2]["nome"], obj.itens.length);\n' +
    "se_amostrar(obj.itens[1].nome.toUpperCase().length, [3, 1, 2].slice(1)[0]);";
  assert.equal(saida(programa), "Ed Lu 3\n3 1\n");
});

test("índice e membro podem ser alvo de atribuição e de ++/--", () => {
  const programa =
    'bahea o = {"n": 1, "l": [10, 20]};\n' +
    "o.n = 5;\n" +
    "o.n += 2;\n" +
    "o.l[0]++;\n" +
    'o["l"][1]--;\n' +
    'o.novo = "oxe";\n' +
    "se_amostrar(o.n, o.l[0], o.l[1], o.novo);";
  assert.equal(saida(programa), "7 11 19 oxe\n");
  assert.equal(saida("por_vida l = [1];\nl[0] = 2;\nl.push(3);\nse_amostrar(l);"), "[ 2, 3 ]\n");
});

test("{ no início de comando sempre abre um bloco", () => {
  assertErro('{"a": 1};', 'Vixe! Linha 1, coluna 5: esperava ";"');
  assert.equal(gerado('({"a": 1});'), '"use strict";\n\n({"a": 1});\n');
  assert.equal(saida('({"a": 1}).a;\nse_amostrar(({"a": 2}).a);'), "2\n");
});

test('a chave "__proto__" não pode se repetir no mesmo objeto', () => {
  const descricao = 'a chave "__proto__" não pode se repetir no mesmo objeto';
  assertErro(
    'bahea o = {"__proto__": vazio, "__proto__": vazio};',
    `Vixe! Linha 1, coluna 32: ${descricao}`,
  );
  assertErro(
    `bahea o = {"__proto__": 1, "${BARRA}u005f_proto__": 2};`,
    `Vixe! Linha 1, coluna 28: ${descricao}`,
  );
  assert.equal(saida('bahea o = {"a": 1, "a": 2, "__proto__": vazio};\nse_amostrar(o.a);'), "2\n");
});
