// Gerador de código: percorre a AST e emite JavaScript indentado, seguindo a
// tabela "Transpilação para JavaScript" de docs/gramatica.md.
import { LEXEMAS } from "./lexemas.js";
import { FUNCAO_QUESITO, NOME_QUESITO } from "./funcao-quesito.js";

const RECUO = "  ";

export function gerarJavaScript(programa) {
  const linhas = ['"use strict";'];
  if (programa.usaQuesito) linhas.push("", FUNCAO_QUESITO);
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
    case "Declaracao":
      linhas.push(`${recuo}${gerarDeclaracao(comando)};`);
      break;
    case "Bloco":
      gerarBloco(recuo, comando, nivel, linhas);
      break;
    case "Se":
      gerarSe(recuo, comando, nivel, linhas);
      break;
    case "RameRame":
      gerarBloco(
        `${recuo}${LEXEMAS.get("rame_rame")} (${gerarExpressao(comando.condicao)}) `,
        comando.corpo,
        nivel,
        linhas,
      );
      break;
    case "Salto":
      linhas.push(`${recuo}${LEXEMAS.get(comando.lexema)};`);
      break;
    case "Arrodear":
      gerarBloco(
        `${recuo}${LEXEMAS.get("arrodear")} (${gerarPartesDoArrodear(comando)}) `,
        comando.corpo,
        nivel,
        linhas,
      );
      break;
    case "Funcao": {
      const parametros = comando.parametros.map((parametro) => parametro.texto).join(", ");
      gerarBloco(
        `${recuo}${LEXEMAS.get("armengue")} ${comando.nome.texto}(${parametros}) `,
        comando.corpo,
        nivel,
        linhas,
      );
      break;
    }
    case "Receba": {
      const valor = comando.valor === null ? "" : ` ${gerarExpressao(comando.valor)}`;
      linhas.push(`${recuo}${LEXEMAS.get("receba")}${valor};`);
      break;
    }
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

// Declaração sem o ";": `let x = 1`.
function gerarDeclaracao({ lexema, nome, valor }) {
  const inicial = valor === null ? "" : ` = ${gerarExpressao(valor)}`;
  return `${LEXEMAS.get(lexema)} ${nome.texto}${inicial}`;
}

// As partes vazias ficam sem espaço: `for (;;)`, `for (; i < n;)`.
function gerarPartesDoArrodear({ inicio, condicao, atualizacao }) {
  let inicioGerado = "";
  if (inicio?.tipo === "Declaracao") inicioGerado = gerarDeclaracao(inicio);
  else if (inicio !== null) inicioGerado = gerarExpressao(inicio);
  const comEspaco = (expressao) => (expressao === null ? "" : ` ${gerarExpressao(expressao)}`);
  return `${inicioGerado};${comEspaco(condicao)};${comEspaco(atualizacao)}`;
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
    case "Quesito":
      return `${NOME_QUESITO}(${gerarExpressao(expressao.pergunta)})`;
    case "Lista":
      return `[${expressao.itens.map(gerarExpressao).join(", ")}]`;
    case "Objeto": {
      const pares = expressao.pares.map(
        ({ chave, valor }) => `${chave.texto}: ${gerarExpressao(valor)}`,
      );
      return `{${pares.join(", ")}}`;
    }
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
