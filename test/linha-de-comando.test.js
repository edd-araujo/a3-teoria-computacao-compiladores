import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BAIANOL = join(import.meta.dirname, "..", "baianol.js");

// Cria uma pasta temporária com os arquivos dados ({ caminho: conteúdo }).
function pastaCom(arquivos) {
  const pasta = mkdtempSync(join(tmpdir(), "baianol-"));
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(join(pasta, caminho, ".."), { recursive: true });
    writeFileSync(join(pasta, caminho), conteudo);
  }
  return pasta;
}

function rodar(pasta, comando, ...argumentos) {
  return spawnSync(process.execPath, [comando, ...argumentos], { cwd: pasta, encoding: "utf8" });
}

test("grava o .js ao lado do original, e ele roda sozinho no Node.js", () => {
  const pasta = pastaCom({ "programas/ola.bnl": 'se_amostrar("Colé,", 1, 2.5);\n' });

  const transpilacao = rodar(pasta, BAIANOL, "programas/ola.bnl");
  assert.equal(transpilacao.stderr, "");
  assert.equal(transpilacao.stdout, "");
  assert.equal(transpilacao.status, 0);
  assert.match(readFileSync(join(pasta, "programas/ola.js"), "utf8"), /^"use strict";/);

  const execucao = rodar(pasta, "programas/ola.js");
  assert.equal(execucao.stdout, "Colé, 1 2.5\n");
  assert.equal(execucao.status, 0);
});

test("com --rodar, grava o .js e mostra a saída do programa", () => {
  const pasta = pastaCom({ "ola.bnl": 'se_amostrar("Colé");\nse_amostrar(42);\n' });

  const resultado = rodar(pasta, BAIANOL, "ola.bnl", "--rodar");
  assert.equal(resultado.stderr, "");
  assert.equal(resultado.stdout, "Colé\n42\n");
  assert.equal(resultado.status, 0);
  assert.ok(existsSync(join(pasta, "ola.js")));
});

test("aceita arquivo salvo como UTF-8 com BOM", () => {
  const bytesBom = Buffer.from([0xef, 0xbb, 0xbf]);
  const pasta = pastaCom({
    "ola.bnl": Buffer.concat([bytesBom, Buffer.from("se_amostrar(1);\n")]),
  });

  const resultado = rodar(pasta, BAIANOL, "ola.bnl", "--rodar");
  assert.equal(resultado.stderr, "");
  assert.equal(resultado.stdout, "1\n");
  assert.equal(resultado.status, 0);
});

test("com erro, imprime só a mensagem, não grava o .js e sai com código 1", () => {
  const pasta = pastaCom({ "quebrado.bnl": "se_amostrar(1)\nse_amostrar(2);\n" });

  const resultado = rodar(pasta, BAIANOL, "quebrado.bnl", "--rodar");
  assert.equal(resultado.stderr, 'Vixe! Linha 1, coluna 15: esperava ";"\n');
  assert.equal(resultado.stdout, "");
  assert.equal(resultado.status, 1);
  assert.ok(!existsSync(join(pasta, "quebrado.js")));
});

test("arquivo inexistente ou nenhum arquivo dá mensagem com Vixe! e código 1", () => {
  const pasta = pastaCom({});
  for (const argumentos of [["sumiu.bnl"], [], ["--rodar"]]) {
    const resultado = rodar(pasta, BAIANOL, ...argumentos);
    assert.match(resultado.stderr, /^Vixe! .+\n$/);
    assert.equal(resultado.status, 1);
  }
});

test("extensão errada e opção desconhecida dão mensagem com Vixe! e código 1", () => {
  const pasta = pastaCom({ "ola.txt": "se_amostrar(1);", "ola.bnl": "se_amostrar(1);" });
  for (const argumentos of [["ola.txt"], ["ola.bnl", "--correr"], ["ola.bnl", "ola.bnl"]]) {
    const resultado = rodar(pasta, BAIANOL, ...argumentos);
    assert.match(resultado.stderr, /^Vixe! .+\n$/);
    assert.equal(resultado.status, 1);
  }
  assert.ok(!existsSync(join(pasta, "ola.js")));
});

test("arquivo .bnl.json grava o .json ao lado do original, mesmo salvo com BOM", () => {
  const pasta = pastaCom({
    "dados/time.bnl.json":
      '\uFEFF{"nome": "Bahêa", "titulos": [1959, 1988], "rebaixado": culhuda}\n',
  });

  const resultado = rodar(pasta, BAIANOL, "dados/time.bnl.json");
  assert.equal(resultado.stderr, "");
  assert.equal(resultado.stdout, "");
  assert.equal(resultado.status, 0);
  assert.deepEqual(JSON.parse(readFileSync(join(pasta, "dados/time.json"), "utf8")), {
    nome: "Bahêa",
    titulos: [1959, 1988],
    rebaixado: false,
  });
});

test("arquivo .bnl.json com erro não grava o .json e sai com código 1", () => {
  const pasta = pastaCom({ "dados.bnl.json": '{"a": 1,\n "b": x}' });

  const resultado = rodar(pasta, BAIANOL, "dados.bnl.json");
  assert.equal(
    resultado.stderr,
    'Vixe! Linha 2, coluna 7: "x" é um nome; arquivos .bnl.json só aceitam valores fixos\n',
  );
  assert.equal(resultado.stdout, "");
  assert.equal(resultado.status, 1);
  assert.ok(!existsSync(join(pasta, "dados.json")));
});

test("--rodar com arquivo .bnl.json dá mensagem com Vixe! e código 1", () => {
  const pasta = pastaCom({ "dados.bnl.json": "[1]" });

  const resultado = rodar(pasta, BAIANOL, "dados.bnl.json", "--rodar");
  assert.match(resultado.stderr, /^Vixe! .*--rodar.*\.bnl\.json.*\n$/);
  assert.equal(resultado.status, 1);
  assert.ok(!existsSync(join(pasta, "dados.json")));
});
