import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { assertErro, BAIANOL, gerado, pastaCom } from "./auxiliares.js";

// Roda `node ...argumentos` na pasta, mandando `entrada` pela entrada padrão.
function rodar(pasta, argumentos, entrada) {
  return spawnSync(process.execPath, argumentos, { cwd: pasta, input: entrada, encoding: "utf8" });
}

// Roda `node baianol.js programa.bnl --rodar` com a entrada dada, confere que o
// programa terminou sem erro e devolve a saída.
function saidaCom(programa, entrada) {
  const pasta = pastaCom({ "programa.bnl": programa });
  const resultado = rodar(pasta, [BAIANOL, "programa.bnl", "--rodar"], entrada);
  assert.equal(resultado.stderr, "");
  assert.equal(resultado.status, 0);
  return resultado.stdout;
}

test("quesito escreve a pergunta sem quebra de linha e devolve a linha digitada", () => {
  const programa = 'bahea nome = quesito("Qual seu nome? ");\nse_amostrar("Colé,", nome);\n';
  assert.equal(saidaCom(programa, "Ed\n"), "Qual seu nome? Colé, Ed\n");
});

test("programas sem quesito não incluem a função auxiliar", () => {
  assert.equal(gerado("se_amostrar(1);"), '"use strict";\n\nconsole.log(1);\n');
  assert.doesNotMatch(gerado("bahea quesitos = 1;"), /__baianol_/);
});

test("quesito vira a chamada da função auxiliar, incluída uma vez no início", () => {
  const javascript = gerado('bahea a = quesito("A? ");\nbahea b = quesito("B? ");');
  assert.ok(javascript.startsWith('"use strict";\n\n// Função auxiliar do quesito'));
  assert.ok(
    javascript.endsWith(
      '\n\nlet a = __baianol_quesito("A? ");\nlet b = __baianol_quesito("B? ");\n',
    ),
  );
  assert.equal(javascript.match(/const __baianol_quesito =/g).length, 1);
});

test("várias chamadas seguidas leem linhas seguidas da entrada", () => {
  const programa =
    'bahea nome = quesito("Nome? ");\n' +
    'bahea time = quesito("Time? ");\n' +
    'se_amostrar(nome, "torce pro", time);';
  assert.equal(saidaCom(programa, "Ed\nBahêa\n"), "Nome? Time? Ed torce pro Bahêa\n");
});

test("quando a entrada acaba, quesito devolve vazio", () => {
  const programa = 'se_amostrar(quesito(""), quesito(""), quesito(""));';
  assert.equal(saidaCom(programa, "um\n"), "um null null\n");
  assert.equal(saidaCom(programa, ""), "null null null\n");
  assert.equal(saidaCom(programa, "sem quebra no fim"), "sem quebra no fim null null\n");
});

test("linha vazia devolve texto vazio e a quebra de linha do Windows é tirada", () => {
  const programa = 'se_amostrar(quesito("") === "", quesito(""), quesito(""));';
  assert.equal(saidaCom(programa, "\nEd\r\nBia\r\n"), "true Ed Bia\n");
});

test("lê entradas maiores que um pedaço de leitura, linha por linha", () => {
  const programa =
    "bahea soma = 0;\n" +
    'bahea linha = quesito("");\n' +
    "rame_rame (linha !== vazio) {\n" +
    "  soma += Number(linha);\n" +
    '  linha = quesito("");\n' +
    "}\n" +
    "se_amostrar(soma);";
  const numeros = Array.from({ length: 3000 }, (_, i) => i + 1);
  assert.equal(saidaCom(programa, numeros.join("\n") + "\n"), "4501500\n");
});

test("a pergunta é escrita exatamente como foi passada", () => {
  const programa = 'quesito("Aperte Enter");\nquesito(42);\nse_amostrar("!");';
  assert.equal(saidaCom(programa, "\n\n"), "Aperte Enter42!\n");
});

test("Number(quesito(...)) + 1 faz a conta", () => {
  const programa = 'bahea idade = Number(quesito("Idade? ")) + 1;\nse_amostrar(idade);';
  assert.equal(saidaCom(programa, "20\n"), "Idade? 21\n");
});

test("a pergunta aparece antes de o programa esperar a resposta", async () => {
  const pasta = pastaCom({
    "programa.bnl": 'se_amostrar("Oxe!");\nse_amostrar("Colé,", quesito("Nome? "));',
  });
  const filho = spawn(process.execPath, [BAIANOL, "programa.bnl", "--rodar"], { cwd: pasta });
  const fim = new Promise((resolve) => filho.on("close", resolve));
  let saida = "";
  filho.stdout.setEncoding("utf8");
  filho.stdout.on("data", (pedaco) => {
    saida += pedaco;
    // A resposta só é enviada depois que a pergunta chega.
    if (saida === "Oxe!\nNome? ") filho.stdin.end("Ed\n");
  });
  const espera = setTimeout(() => filho.kill(), 5000);
  assert.equal(await fim, 0);
  clearTimeout(espera);
  assert.equal(saida, "Oxe!\nNome? Colé, Ed\n");
});

test("o .js gerado roda sozinho, como script e como módulo ES", () => {
  const programa = 'se_amostrar("Colé,", quesito("Nome? "));';
  for (const extras of [{}, { "package.json": '{ "type": "module" }' }]) {
    const pasta = pastaCom({ "programa.bnl": programa, ...extras });
    assert.equal(rodar(pasta, [BAIANOL, "programa.bnl"]).stderr, "");
    const execucao = rodar(pasta, ["programa.js"], "Ed\n");
    assert.equal(execucao.stderr, "");
    assert.equal(execucao.stdout, "Nome? Colé, Ed\n");
  }
});

test("quesito sem parênteses, sem argumento ou com mais de um argumento é erro", () => {
  assertErro(
    "bahea q = quesito;",
    'Vixe! Linha 1, coluna 18: "quesito" precisa de parênteses: esperava "("',
  );
  assertErro(
    "quesito();",
    'Vixe! Linha 1, coluna 9: "quesito" precisa de um argumento: a pergunta',
  );
  assertErro(
    'quesito("a", "b");',
    'Vixe! Linha 1, coluna 12: "quesito" recebe um argumento só: a pergunta',
  );
  assertErro('quesito("a";', 'Vixe! Linha 1, coluna 12: esperava ")"');
});

test("o programa pode usar como nomes os globais que a função auxiliar usa", () => {
  const programa =
    'bahea resposta = quesito("Nome? ");\n' +
    'se_amostrar("Colé,", resposta);\n' +
    "bahea Buffer = 1;\n" +
    "bahea String = 2;\n" +
    "bahea Atomics = 3;\n" +
    "bahea SharedArrayBuffer = 4;\n" +
    "bahea Int32Array = 5;\n" +
    "bahea globalThis = 6;";
  assert.equal(saidaCom(programa, "Ed\n"), "Nome? Colé, Ed\n");
});
