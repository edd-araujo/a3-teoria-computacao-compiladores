// Gerador de código: percorre a AST e emite JavaScript indentado, seguindo a
// tabela "Transpilação para JavaScript" de docs/gramatica.md.
import { LEXEMAS } from "./lexemas.js";

const RECUO = "  ";

export function gerarJavaScript(programa) {
  const linhas = ['"use strict";'];
  if (programa.comandos.length > 0) linhas.push("");
  for (const comando of programa.comandos) gerarComando(comando, 0, linhas);
  return linhas.join("\n") + "\n";
}

function gerarComando(comando, nivel, linhas) {
  switch (comando.tipo) {
    case "SeAmostrar": {
      const argumentos = comando.argumentos.map(gerarExpressao).join(", ");
      linhas.push(`${RECUO.repeat(nivel)}${LEXEMAS.get("se_amostrar")}(${argumentos});`);
      break;
    }
    default:
      throw new Error(`comando sem gerador: ${comando.tipo}`);
  }
}

function gerarExpressao(expressao) {
  switch (expressao.tipo) {
    case "Numero":
    case "String":
      return expressao.texto;
    default:
      throw new Error(`expressão sem gerador: ${expressao.tipo}`);
  }
}
