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
  const recuo = RECUO.repeat(nivel);
  switch (comando.tipo) {
    case "SeAmostrar": {
      const argumentos = comando.argumentos.map(gerarExpressao).join(", ");
      linhas.push(`${recuo}${LEXEMAS.get("se_amostrar")}(${argumentos});`);
      break;
    }
    case "Declaracao": {
      const valor = comando.valor === null ? "" : ` = ${gerarExpressao(comando.valor)}`;
      linhas.push(`${recuo}${LEXEMAS.get(comando.lexema)} ${comando.nome.texto}${valor};`);
      break;
    }
    case "Bloco":
      gerarBloco(recuo, comando, nivel, linhas);
      break;
    case "Se":
      gerarSe(recuo, comando, nivel, linhas);
      break;
    case "ComandoExpressao":
      linhas.push(`${recuo}${gerarExpressao(comando.expressao)};`);
      break;
    default:
      throw new Error(`comando sem gerador: ${comando.tipo}`);
  }
}

// Emite o bloco na linha que começa com `prefixo` (o recuo e o que vem antes do "{").
function gerarBloco(prefixo, bloco, nivel, linhas) {
  if (bloco.comandos.length === 0) {
    linhas.push(`${prefixo}{}`);
    return;
  }
  linhas.push(`${prefixo}{`);
  for (const comando of bloco.comandos) gerarComando(comando, nivel + 1, linhas);
  linhas.push(`${RECUO.repeat(nivel)}}`);
}

// O "else" continua na linha do "}" que fecha o ramo anterior: `} else {`.
function gerarSe(prefixo, se, nivel, linhas) {
  gerarBloco(
    `${prefixo}${LEXEMAS.get("se_ligue")} (${gerarExpressao(se.condicao)}) `,
    se.entao,
    nivel,
    linhas,
  );
  if (se.senao === null) return;
  const senao = `${linhas.pop()} ${LEXEMAS.get("aonde")} `;
  if (se.senao.tipo === "Se") gerarSe(senao, se.senao, nivel, linhas);
  else gerarBloco(senao, se.senao, nivel, linhas);
}

function gerarExpressao(expressao) {
  switch (expressao.tipo) {
    case "Numero":
    case "String":
    case "Nome":
      return expressao.texto;
    case "Literal":
      return LEXEMAS.get(expressao.lexema);
    case "Agrupamento":
      return `(${gerarExpressao(expressao.expressao)})`;
    case "Binaria":
      return `${gerarExpressao(expressao.esquerda)} ${expressao.operador} ${gerarExpressao(expressao.direita)}`;
    case "Atribuicao":
      return `${gerarExpressao(expressao.alvo)} ${expressao.operador} ${gerarExpressao(expressao.valor)}`;
    case "Atualizacao":
      return `${gerarExpressao(expressao.alvo)}${expressao.operador}`;
    case "Chamada":
      return `${gerarExpressao(expressao.funcao)}(${expressao.argumentos.map(gerarExpressao).join(", ")})`;
    case "Indice":
      return `${gerarExpressao(expressao.objeto)}[${gerarExpressao(expressao.indice)}]`;
    case "Membro": {
      // Um inteiro seguido de "." seria lido como decimal ("1.x"): o espaço separa.
      const { objeto } = expressao;
      const espaco = objeto.tipo === "Numero" && /^\d+$/.test(objeto.texto) ? " " : "";
      return `${gerarExpressao(objeto)}${espaco}.${expressao.nome.texto}`;
    }
    case "Unaria": {
      // Espaço entre dois "-" seguidos, para "- -x" não virar o decremento "--x".
      const operando = gerarExpressao(expressao.operando);
      const espaco = expressao.operador === "-" && operando.startsWith("-") ? " " : "";
      return `${expressao.operador}${espaco}${operando}`;
    }
    default:
      throw new Error(`expressão sem gerador: ${expressao.tipo}`);
  }
}
