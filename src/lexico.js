// Analisador léxico: transforma o texto-fonte na lista de tokens, cada um com
// tipo, valor, texto original, linha e coluna (veja a gramática léxica em
// docs/gramatica.md).
import { ErroTranspilacao } from "./erro.js";
import { LEXEMAS } from "./lexemas.js";

// Operadores e pontuação, do mais longo para o mais curto (maior casamento).
const SIMBOLOS = [
  ...["===", "!=="],
  ...["==", "!=", "<=", ">=", "&&", "||", "+=", "-=", "*=", "/=", "%=", "++", "--"],
  ...["+", "-", "*", "/", "%", "<", ">", "!", "="],
  ...["(", ")", "{", "}", "[", "]", ";", ",", ":", "."],
];

// Escape = "\" ( '"' | "'" | "\" | "/" | "b" | "f" | "n" | "r" | "t" | "u" Hexa Hexa Hexa Hexa ) ;
const ESCAPES = {
  '"': '"',
  "'": "'",
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
};

// Palavras reservadas do JavaScript: erro em qualquer lugar do código-fonte
// (veja "Nomes (identificadores)" em docs/especificacao.md).
const RESERVADAS_JS = new Set([
  ...["break", "case", "catch", "class", "const", "continue", "debugger", "default", "delete"],
  ...["do", "else", "enum", "export", "extends", "false", "finally", "for", "function", "if"],
  ...["import", "in", "instanceof", "new", "null", "return", "super", "switch", "this", "throw"],
  ...["true", "try", "typeof", "var", "void", "while", "with"],
  // do modo estrito, mais await
  ...["implements", "interface", "let", "package", "private", "protected", "public", "static"],
  ...["yield", "await"],
  // nomes que o modo estrito ou um let no início do programa não deixam declarar
  ...["eval", "arguments", "undefined", "NaN", "Infinity"],
]);

// O lexema que faz o papel de cada palavra do JavaScript (ex.: "if" → "se_ligue").
const LEXEMA_DO_JS = new Map(
  [...LEXEMAS].filter(([, js]) => js !== null).map(([lexema, js]) => [js, lexema]),
);

const ehDigito = (c) => c >= "0" && c <= "9";
const ehInicioNome = (c) =>
  (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_" || c === "$";
const ehParteNome = (c) => ehInicioNome(c) || ehDigito(c);

export function analisarLexico(fonte) {
  const tokens = [];
  let i = 0;
  let linha = 1;
  let coluna = 1;

  const atual = (deslocamento = 0) => fonte[i + deslocamento];
  const posicao = () => ({ linha, coluna });

  function avancar() {
    const c = fonte[i];
    if (c === "\n" || c === "\r") {
      i += c === "\r" && fonte[i + 1] === "\n" ? 2 : 1;
      linha++;
      coluna = 1;
    } else {
      i += fonte.codePointAt(i) > 0xffff ? 2 : 1;
      coluna++;
    }
  }

  // `fim` é a posição logo depois do token.
  function adicionar(tipo, valor, inicio, pos) {
    tokens.push({ tipo, valor, texto: fonte.slice(inicio, i), ...pos, fim: posicao() });
  }

  // Número = Inteiro [ "." Dígito { Dígito } ] [ Expoente ] ;
  function lerNumero(pos) {
    if (atual() === "0" && ehDigito(atual(1))) {
      throw new ErroTranspilacao("número com zero à esquerda", pos);
    }
    lerDigitos();
    if (atual() === ".") {
      avancar();
      if (!ehDigito(atual())) throw new ErroTranspilacao("número sem dígito depois do ponto", pos);
      lerDigitos();
    }
    if (atual() === "e" || atual() === "E") {
      avancar();
      if (atual() === "+" || atual() === "-") avancar();
      if (!ehDigito(atual())) throw new ErroTranspilacao("número sem dígito no expoente", pos);
      lerDigitos();
    }
  }

  function lerDigitos() {
    while (ehDigito(atual())) avancar();
  }

  // StringDupla = '"' { CaractereDuplo | Escape } '"' ;
  // StringSimples = "'" { CaractereSimples | Escape } "'" ;
  // Devolve o valor da string, com os escapes já trocados.
  function lerString(pos) {
    const aspas = atual();
    let valor = "";
    avancar();
    while (atual() !== aspas) {
      if (fimDaLinha()) throw new ErroTranspilacao("string sem fechamento", pos);
      if (atual() === "\\") {
        valor += lerEscape(pos);
      } else {
        valor += String.fromCodePoint(fonte.codePointAt(i));
        avancar();
      }
    }
    avancar();
    return valor;
  }

  function lerEscape(posString) {
    const pos = posicao();
    avancar();
    if (fimDaLinha()) throw new ErroTranspilacao("string sem fechamento", posString);
    const c = atual();
    if (c === "u") {
      const hexa = fonte.slice(i + 1, i + 5);
      if (!/^[0-9a-fA-F]{4}$/.test(hexa)) {
        throw new ErroTranspilacao('escape "\\u" precisa de 4 dígitos hexadecimais', pos);
      }
      for (let n = 0; n < 5; n++) avancar();
      return String.fromCharCode(parseInt(hexa, 16));
    }
    if (!Object.hasOwn(ESCAPES, c)) {
      const escape = "\\" + String.fromCodePoint(fonte.codePointAt(i));
      throw new ErroTranspilacao(`escape "${escape}" não existe`, pos);
    }
    avancar();
    return ESCAPES[c];
  }

  function pularComentarioDeBloco(pos) {
    const fechamento = fonte.indexOf("*/", i + 2);
    if (fechamento === -1) throw new ErroTranspilacao("comentário de bloco sem fechamento", pos);
    while (i < fechamento + 2) avancar();
  }

  const depoisDoPonto = () => tokens.at(-1)?.tipo === "simbolo" && tokens.at(-1).valor === ".";

  function verificarNome(palavra, pos) {
    if (RESERVADAS_JS.has(palavra)) {
      let descricao = `"${palavra}" é palavra reservada do JavaScript e não pode ser usada no baianol#`;
      if (depoisDoPonto()) {
        descricao += `; use ["${palavra}"] no lugar de ".${palavra}"`;
      } else if (LEXEMA_DO_JS.has(palavra)) {
        descricao += `; use "${LEXEMA_DO_JS.get(palavra)}"`;
      }
      throw new ErroTranspilacao(descricao, pos);
    }
  }

  const fimDaLinha = () => i >= fonte.length || atual() === "\n" || atual() === "\r";

  while (i < fonte.length) {
    const c = atual();
    const pos = posicao();
    const inicio = i;

    if (c === " " || c === "\t" || c === "\n" || c === "\r") {
      avancar();
    } else if (c === "/" && atual(1) === "/") {
      while (!fimDaLinha()) avancar();
    } else if (c === "/" && atual(1) === "*") {
      pularComentarioDeBloco(pos);
    } else if (ehInicioNome(c)) {
      while (i < fonte.length && ehParteNome(atual())) avancar();
      const palavra = fonte.slice(inicio, i);
      verificarNome(palavra, pos);
      adicionar(LEXEMAS.has(palavra) ? "lexema" : "nome", palavra, inicio, pos);
    } else if (ehDigito(c)) {
      lerNumero(pos);
      adicionar("numero", Number(fonte.slice(inicio, i)), inicio, pos);
    } else if (c === "." && ehDigito(atual(1))) {
      throw new ErroTranspilacao("número sem dígito antes do ponto", pos);
    } else if (c === '"' || c === "'") {
      adicionar("string", lerString(pos), inicio, pos);
    } else {
      const simbolo = SIMBOLOS.find((simbolo) => fonte.startsWith(simbolo, i));
      if (simbolo === undefined) {
        const caractere = String.fromCodePoint(fonte.codePointAt(i));
        throw new ErroTranspilacao(
          `caractere ${JSON.stringify(caractere)} não pertence à linguagem`,
          pos,
        );
      }
      for (let n = 0; n < simbolo.length; n++) avancar();
      adicionar("simbolo", simbolo, inicio, pos);
    }
  }

  tokens.push({ tipo: "fim", valor: null, texto: "", ...posicao(), fim: posicao() });
  return tokens;
}
