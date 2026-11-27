// Linha de comando do transpilador baianol#.
//
//   node baianol.js arquivo.bnl            grava arquivo.js ao lado do original
//   node baianol.js arquivo.bnl --rodar    grava arquivo.js e executa no Node.js
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { transpilar, ErroTranspilacao } from "./src/transpilar.js";

const USO = "node baianol.js arquivo.bnl [--rodar]";

// Erro de uso da linha de comando (arquivo faltando, opção desconhecida etc.).
class ErroUso extends Error {}

function principal(argumentos) {
  const opcoes = argumentos.filter((argumento) => argumento.startsWith("--"));
  const arquivos = argumentos.filter((argumento) => !argumento.startsWith("--"));

  const desconhecida = opcoes.find((opcao) => opcao !== "--rodar");
  if (desconhecida !== undefined) {
    throw new ErroUso(`Vixe! Opção desconhecida: ${desconhecida}. Uso: ${USO}`);
  }
  if (arquivos.length !== 1) throw new ErroUso(`Vixe! Informe um arquivo .bnl. Uso: ${USO}`);

  const [entrada] = arquivos;
  if (!entrada.endsWith(".bnl")) {
    throw new ErroUso(`Vixe! O arquivo precisa terminar em .bnl: ${entrada}`);
  }
  const saida = entrada.slice(0, -".bnl".length) + ".js";

  const javascript = transpilar(ler(entrada), { tipo: "programa" });
  gravar(saida, javascript);

  if (opcoes.includes("--rodar")) {
    const execucao = spawnSync(process.execPath, [saida], { stdio: "inherit" });
    process.exitCode = execucao.status ?? 1;
  }
}

function ler(arquivo) {
  try {
    return readFileSync(arquivo, "utf8");
  } catch (erro) {
    if (erro.code === "ENOENT") throw new ErroUso(`Vixe! Arquivo não encontrado: ${arquivo}`);
    throw new ErroUso(`Vixe! Não deu para ler o arquivo ${arquivo}: ${erro.message}`);
  }
}

function gravar(arquivo, conteudo) {
  try {
    writeFileSync(arquivo, conteudo);
  } catch (erro) {
    throw new ErroUso(`Vixe! Não deu para gravar o arquivo ${arquivo}: ${erro.message}`);
  }
}

try {
  principal(process.argv.slice(2));
} catch (erro) {
  if (!(erro instanceof ErroTranspilacao || erro instanceof ErroUso)) throw erro;
  console.error(erro.message);
  process.exitCode = 1;
}
