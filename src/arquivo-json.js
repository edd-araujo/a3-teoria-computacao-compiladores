// Arquivos .bnl.json do subdialeto JSON (ADR 0001). O valor é lido pelas
// mesmas regras de Lista, Objeto e Primária dos programas (src/sintatico.js);
// aqui ficam só as restrições do arquivo de dados (valores fixos, como no
// JSON, veja a gramática ArquivoJSON de docs/gramatica.md) e o gerador do JSON
// padrão formatado.
import { ErroTranspilacao } from "./erro.js";
import { LEXEMAS } from "./lexemas.js";
import { analisarExpressao } from "./sintatico.js";

const RECUO = "  ";

const LITERAIS = new Set(["rebocado", "culhuda", "vazio"]);

// Símbolos do JSON; o "-" de um número negativo é conferido à parte.
const PONTUACAO = new Set(["{", "}", "[", "]", ":", ","]);

// Limite de listas e objetos um dentro do outro: o analisador sintático e o
// gerador são recursivos, e um arquivo mais fundo estouraria a pilha do Node.js.
const PROFUNDIDADE_MAXIMA = 300;

const SO_VALORES = "arquivos .bnl.json só aceitam valores fixos";

// Recebe os tokens do analisador léxico e devolve a AST do único valor do
// arquivo. Vale o erro que aparece primeiro no arquivo: o de um token que não
// é do JSON ou o da análise sintática dos tokens que vêm antes dele.
export function analisarArquivoJSON(tokens) {
  const foraDoJSON = primeiroTokenForaDoJSON(tokens);
  if (foraDoJSON === null) return analisarValor(tokens);

  const { erro, indice, cedeEmEmpate } = foraDoJSON;
  const antes = [...tokens.slice(0, indice), fimEm(tokens[indice])];
  try {
    analisarValor(antes);
  } catch (erroSintatico) {
    if (!(erroSintatico instanceof ErroTranspilacao)) throw erroSintatico;
    const empate = erroSintatico.linha === erro.linha && erroSintatico.coluna === erro.coluna;
    if (vemAntes(erroSintatico, erro) || (empate && cedeEmEmpate)) throw erroSintatico;
  }
  throw erro;
}

// ArquivoJSON = ValorJSON ; com os tokens já conferidos, só sobra a estrutura.
function analisarValor(tokens) {
  const { expressao, proximo } = analisarExpressao(tokens);
  if (proximo.tipo !== "fim") {
    throw new ErroTranspilacao(
      comecaValor(proximo) ? "o arquivo .bnl.json tem um valor só" : "esperava o fim do arquivo",
      proximo,
    );
  }
  return expressao;
}

// Procura o primeiro token que o JSON não tem ou que está onde o JSON não
// deixa: nomes, lexemas de programa, operações, índices, aspas simples, o
// escape \' , caracteres de controle crus e aninhamento fundo demais. Devolve
// o erro, o índice do token em que a análise sintática deve parar e se, com os
// dois erros na mesma posição, vale o da análise sintática; ou null.
function primeiroTokenForaDoJSON(tokens) {
  let profundidade = 0;
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    const anterior = tokens[k - 1];
    const seguinte = tokens[k + 1];
    const fora = (descricao, { indice = k, cedeEmEmpate = false, pos = t } = {}) => ({
      erro: new ErroTranspilacao(descricao, pos),
      indice,
      cedeEmEmpate,
    });

    if (t.tipo === "nome") {
      if (seguinte.tipo === "simbolo" && seguinte.valor === ":") {
        return fora("a chave do objeto tem que ser uma string entre aspas duplas");
      }
      return fora(`"${t.valor}" é um nome; ${SO_VALORES}`);
    }
    if (t.tipo === "lexema" && !LITERAIS.has(t.valor)) {
      return fora(`"${t.valor}" é um lexema de programa; ${SO_VALORES}`);
    }
    if (t.tipo === "string") {
      const erro = erroDaString(t);
      // A string em si a análise sintática aceita: ela para logo depois.
      if (erro !== null) return { erro, indice: k + 1, cedeEmEmpate: false };
    }
    if (t.tipo !== "simbolo") continue;

    if (t.valor === "-") {
      if (terminaValor(anterior)) {
        return fora(`"-" depois de um valor é uma operação; ${SO_VALORES}`);
      }
      if (seguinte.tipo !== "numero") {
        return fora('esperava um número depois do "-"', { indice: k + 1, pos: seguinte });
      }
      if (seguinte.linha !== t.fim.linha || seguinte.coluna !== t.fim.coluna) {
        return fora('o "-" precisa vir colado no número');
      }
    } else if (t.valor === "[" && terminaValor(anterior)) {
      // Depois de um valor, "[" seria um índice. Dentro de uma lista ou de um
      // objeto, a análise sintática explica melhor o que faltou.
      return fora("o arquivo .bnl.json tem um valor só", { cedeEmEmpate: true });
    } else if (!PONTUACAO.has(t.valor)) {
      return fora(`"${t.valor}" não é do JSON; ${SO_VALORES}`);
    }

    if (t.valor === "[" || t.valor === "{") profundidade++;
    if (t.valor === "]" || t.valor === "}") profundidade--;
    if (profundidade > PROFUNDIDADE_MAXIMA) {
      return fora(`lista ou objeto aninhado em mais de ${PROFUNDIDADE_MAXIMA} níveis`);
    }
  }
  return null;
}

const BARRA = "\\";

// StringDupla do JSON: entre aspas duplas, sem o escape \' (que só existe no
// baianol#) e sem caracteres de controle crus. A coluna conta code points.
function erroDaString(t) {
  if (t.texto.startsWith("'")) {
    return new ErroTranspilacao("strings em arquivo .bnl.json usam aspas duplas", t);
  }
  const caracteres = [...t.texto];
  for (let n = 1; n < caracteres.length - 1; n++) {
    const pos = { linha: t.linha, coluna: t.coluna + n };
    if (caracteres[n] === BARRA) {
      if (caracteres[n + 1] === "'") {
        return new ErroTranspilacao(`escape "${BARRA}'" não existe no JSON; escreva só "'"`, pos);
      }
      n++;
    } else if (caracteres[n].codePointAt(0) < 0x20) {
      const codigo = caracteres[n].codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
      return new ErroTranspilacao(
        `caractere de controle U+${codigo} cru dentro da string; no JSON, use um escape como "${BARRA}t"`,
        pos,
      );
    }
  }
  return null;
}

const terminaValor = (t) =>
  t !== undefined &&
  (["string", "numero", "lexema"].includes(t.tipo) ||
    (t.tipo === "simbolo" && (t.valor === "]" || t.valor === "}")));

const comecaValor = (t) =>
  ["string", "numero"].includes(t.tipo) ||
  (t.tipo === "lexema" && LITERAIS.has(t.valor)) ||
  (t.tipo === "simbolo" && ["{", "[", "-"].includes(t.valor));

const vemAntes = (a, b) => a.linha < b.linha || (a.linha === b.linha && a.coluna < b.coluna);

// Token de fim na posição do token dado, para analisar só o que vem antes dele.
const fimEm = ({ linha, coluna }) => ({
  tipo: "fim",
  valor: null,
  texto: "",
  linha,
  coluna,
  fim: { linha, coluna },
});

// Gera o JSON padrão do valor, com recuo de 2 espaços, como JSON.stringify(valor, null, 2).
// Strings e números saem como estão no arquivo: depois das restrições acima,
// a grafia deles é a mesma do JSON.
export function gerarJSON(valor) {
  return gerarValor(valor, 0) + "\n";
}

function gerarValor(valor, nivel) {
  switch (valor.tipo) {
    case "Numero":
    case "String":
      return valor.texto;
    case "Unaria":
      return `-${valor.operando.texto}`;
    case "Literal":
      return LEXEMAS.get(valor.lexema);
    case "Lista":
      return gerarComposto("[", "]", valor.itens, nivel, (item) => gerarValor(item, nivel + 1));
    case "Objeto":
      return gerarComposto(
        "{",
        "}",
        valor.pares,
        nivel,
        (par) => `${par.chave.texto}: ${gerarValor(par.valor, nivel + 1)}`,
      );
    default:
      throw new Error(`valor sem gerador: ${valor.tipo}`);
  }
}

// Um item por linha, um nível de recuo para dentro; vazio fica `[]` ou `{}`.
function gerarComposto(abertura, fechamento, itens, nivel, gerarItem) {
  if (itens.length === 0) return abertura + fechamento;
  const recuo = RECUO.repeat(nivel + 1);
  const linhas = itens.map((item) => recuo + gerarItem(item));
  return `${abertura}\n${linhas.join(",\n")}\n${RECUO.repeat(nivel)}${fechamento}`;
}
