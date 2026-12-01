import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BAIANOL, json, pastaCom } from "./auxiliares.js";

// Cada exemplo.bnl da pasta exemplos/ tem a saída esperada em exemplo.saida.txt
// e, quando usa quesito, a entrada fixa em exemplo.entrada.txt.
const EXEMPLOS = join(import.meta.dirname, "..", "exemplos");

const programas = readdirSync(EXEMPLOS).filter((arquivo) => arquivo.endsWith(".bnl"));

function lerExemplo(arquivo) {
  return readFileSync(join(EXEMPLOS, arquivo), "utf8");
}

test("a pasta de exemplos tem programas", () => {
  assert.ok(programas.length > 0);
});

for (const programa of programas) {
  const nome = programa.slice(0, -".bnl".length);

  test(`o exemplo ${programa} transpila, executa e mostra a saída esperada`, () => {
    const fonte = lerExemplo(programa);
    const temEntrada = existsSync(join(EXEMPLOS, `${nome}.entrada.txt`));
    // Um exemplo que usa quesito precisa de entrada fixa para a saída ser sempre a mesma.
    assert.ok(temEntrada || !fonte.includes("quesito("), `falta ${nome}.entrada.txt`);
    const entrada = temEntrada ? lerExemplo(`${nome}.entrada.txt`) : "";
    const pasta = pastaCom({ [programa]: fonte });
    const execucao = spawnSync(process.execPath, [BAIANOL, programa, "--rodar"], {
      cwd: pasta,
      input: entrada,
      encoding: "utf8",
    });
    assert.equal(execucao.stderr, "");
    assert.equal(execucao.status, 0);
    assert.equal(execucao.stdout, lerExemplo(`${nome}.saida.txt`));
  });
}

test("o exemplo cardapio.bnl.json vira o JSON esperado", () => {
  assert.deepEqual(JSON.parse(json(lerExemplo("cardapio.bnl.json"))), {
    barraca: "Acarajé da Esquina",
    aberta: true,
    entrega: false,
    observacao: null,
    itens: [
      {
        nome: "acarajé",
        preco: 12.5,
        quente: true,
        acompanhamentos: ["vatapá", "caruru", "camarão"],
      },
      { nome: "abará", preco: 11, quente: true, acompanhamentos: [] },
      { nome: "cocada", preco: 4, quente: false, acompanhamentos: [] },
    ],
    horario: { abre: "16:00", fecha: "21:00" },
  });
});
