import vm from "node:vm";
import assert from "node:assert/strict";
import { format } from "node:util";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { transpilar } from "../src/transpilar.js";

// Transpila um programa baianol# e devolve o JavaScript gerado.
export function gerado(fonte) {
  return transpilar(fonte, { tipo: "programa" });
}

// Transpila, executa o JavaScript gerado num contexto isolado e devolve o que
// o console.log escreveu, uma chamada por linha.
export function saida(fonte) {
  const linhas = [];
  const console = { log: (...valores) => linhas.push(format(...valores)) };
  vm.runInNewContext(gerado(fonte), { console });
  return linhas.map((linha) => linha + "\n").join("");
}

// Confere que a transpilação para com o erro do transpilador e a mensagem dada.
export function assertErro(fonte, mensagem) {
  assert.throws(() => gerado(fonte), { name: "ErroTranspilacao", message: mensagem });
}

// Transpila um arquivo .bnl.json e devolve o JSON gerado.
export function json(fonte) {
  return transpilar(fonte, { tipo: "json" });
}

// Confere que a transpilação do arquivo .bnl.json para com o erro do transpilador e a mensagem dada.
export function assertErroJSON(fonte, mensagem) {
  assert.throws(() => json(fonte), { name: "ErroTranspilacao", message: mensagem });
}

// Caminho da linha de comando do transpilador.
export const BAIANOL = join(import.meta.dirname, "..", "baianol.js");

// Cria uma pasta temporária com os arquivos dados ({ caminho: conteúdo }).
export function pastaCom(arquivos) {
  const pasta = mkdtempSync(join(tmpdir(), "baianol-"));
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(join(pasta, caminho, ".."), { recursive: true });
    writeFileSync(join(pasta, caminho), conteudo);
  }
  return pasta;
}
