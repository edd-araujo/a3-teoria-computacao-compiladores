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

// Marca de "UTF-8 com BOM" que alguns editores salvam no início do arquivo.
const BOM = "\uFEFF";

// Prefixo dos nomes que o JavaScript gerado usa (ex.: a função auxiliar de quesito).
const PREFIXO_RESERVADO = "__baianol_";

// O lexema que faz o papel de cada palavra do JavaScript (ex.: "if" → "se_ligue").
const LEXEMA_DO_JS = new Map(
  [...LEXEMAS].filter(([, js]) => js !== null).map(([lexema, js]) => [js, lexema]),
);

const ehDigito = (c) => c >= "0" && c <= "9";

// Uma palavra é lida com letras de qualquer alfabeto, para que um lexema
// escrito com acento (ex.: "bahêa") seja reconhecido e o erro mostre a grafia
// oficial. Um nome, no fim, só pode ter caracteres ASCII.
const ehInicioPalavra = (c) => /^[\p{L}_$]$/u.test(c);
const ehPartePalavra = (c) => /^[\p{L}\p{M}\p{N}_$]$/u.test(c);

const ehAscii = (c) => c.codePointAt(0) <= 0x7f;

// Caractere invisível: de formatação, espaço que não é o espaço comum ou de controle.
const ehInvisivel = (c) => /^[\p{Cf}\p{Zs}\p{Cc}]$/u.test(c);

// Código do caractere nas mensagens de erro: 4 dígitos hexadecimais em
// maiúsculas, ou mais fora do plano básico (ex.: U+00A0, U+E0001).
export function codigoDoCaractere(caractere) {
  const codigo = caractere.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
  return `U+${codigo}`;
}

// Um caractere invisível é mostrado pelo código, sem aspas (ex.: U+00A0); os
// outros, entre aspas (ex.: "ç").
const mostrarCaractere = (caractere) =>
  ehInvisivel(caractere) ? codigoDoCaractere(caractere) : JSON.stringify(caractere);

const erroForaDoAscii = (caractere, pos) =>
  new ErroTranspilacao(
    `caractere ${mostrarCaractere(caractere)} fora do ASCII só pode aparecer dentro de strings e comentários`,
    pos,
  );

const removerAcentos = (texto) => texto.normalize("NFD").replace(/\p{M}/gu, "");

// Junta itens de uma lista em português: "a", "a e b", "a, b e c".
const juntar = (itens) =>
  itens.length === 1 ? itens[0] : `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;

// Um lexema fora da grafia oficial (com outra caixa, acentos ou espaços) é
// erro, e a mensagem mostra a grafia oficial e o que corrigir.
function verificarGrafia(texto, pos) {
  const semAcentos = removerAcentos(texto);
  const lexema = semAcentos.toLowerCase().replace(/[ \t]+/g, "_");
  if (texto === lexema || !LEXEMAS.has(lexema)) return;
  const correcoes = [];
  if (semAcentos !== semAcentos.toLowerCase()) correcoes.push("em minúsculas");
  if (texto !== semAcentos) correcoes.push("sem acento");
  if (/[ \t]/.test(texto)) correcoes.push('com "_" no lugar dos espaços');
  throw new ErroTranspilacao(`escreva "${lexema}", ${juntar(correcoes)}`, pos);
}

// Um caractere fora do ASCII numa palavra é erro. O erro aponta o caractere
// junto com os acentos combinados que vêm depois dele (ex.: "c" + cedilha
// combinada é mostrado como "ç"), e a coluna conta code points.
function verificarAscii(palavra, pos) {
  const caracteres = palavra.match(/\P{M}\p{M}*/gu);
  const indice = caracteres.findIndex((c) => ![...c].every(ehAscii));
  if (indice === -1) return;
  const antes = [...caracteres.slice(0, indice).join("")].length;
  throw erroForaDoAscii(caracteres[indice], { linha: pos.linha, coluna: pos.coluna + antes });
}

// Quantas palavras tem a maior expressão-chave (ex.: "abrir_o_gas" tem 3).
const MAIOR_EXPRESSAO_CHAVE = Math.max(...[...LEXEMAS.keys()].map((l) => l.split("_").length));

// Próxima palavra na mesma linha, separada só por espaços ou tabs.
const PROXIMA_PALAVRA = /[ \t]+[\p{L}_$][\p{L}\p{M}\p{N}_$]*/uy;

// Com `comentarios: false` (arquivos .bnl.json), um comentário é erro.
export function analisarLexico(fonte, { comentarios = true } = {}) {
  const tokens = [];
  // O BOM (U+FEFF) no início do arquivo é uma marca do arquivo, não do
  // programa: é pulado sem contar coluna, como o Node.js faz nos .js.
  let i = fonte.startsWith(BOM) ? 1 : 0;
  let linha = 1;
  let coluna = 1;

  const atual = (deslocamento = 0) => fonte[i + deslocamento];
  // O caractere atual inteiro, mesmo fora do plano básico (dois code units).
  const caractere = () => String.fromCodePoint(fonte.codePointAt(i));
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
        valor += caractere();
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
      const escape = "\\" + caractere();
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

  // Lexema | Identificador ;
  // Identificador = InícioNome { InícioNome | Dígito } ;
  // A palavra é lida com letras de qualquer alfabeto e só depois conferida.
  function lerPalavra(inicio, pos) {
    while (i < fonte.length && ehPartePalavra(caractere())) avancar();
    verificarExpressaoComEspacos(inicio, pos);
    const palavra = fonte.slice(inicio, i);
    verificarGrafia(palavra, pos);
    verificarAscii(palavra, pos);
    verificarNome(palavra, pos);
    adicionar(LEXEMAS.has(palavra) ? "lexema" : "nome", palavra, inicio, pos);
  }

  // Uma expressão-chave escrita na forma do dicionário, com as palavras
  // separadas por espaços (ex.: "se amostrar"), é erro. Duas palavras seguidas
  // na mesma linha nunca formam um programa válido quando a primeira é um nome,
  // e nenhuma expressão-chave começa com um lexema; por isso olhar adiante não
  // recusa programa válido. O hífen não entra: "rame-rame" é uma subtração.
  function verificarExpressaoComEspacos(inicio, pos) {
    const fins = [];
    PROXIMA_PALAVRA.lastIndex = i;
    while (fins.length < MAIOR_EXPRESSAO_CHAVE - 1 && PROXIMA_PALAVRA.exec(fonte) !== null) {
      fins.push(PROXIMA_PALAVRA.lastIndex);
    }
    for (const fim of fins.reverse()) verificarGrafia(fonte.slice(inicio, fim), pos);
  }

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
    if (palavra.startsWith(PREFIXO_RESERVADO)) {
      throw new ErroTranspilacao(
        `"${palavra}" começa com "${PREFIXO_RESERVADO}", prefixo reservado ao transpilador`,
        pos,
      );
    }
  }

  const fimDaLinha = () => i >= fonte.length || atual() === "\n" || atual() === "\r";

  while (i < fonte.length) {
    const c = atual();
    const pos = posicao();
    const inicio = i;

    if (c === " " || c === "\t" || c === "\n" || c === "\r") {
      avancar();
    } else if (c === "/" && (atual(1) === "/" || atual(1) === "*") && !comentarios) {
      throw new ErroTranspilacao("comentários não valem em arquivo .bnl.json", pos);
    } else if (c === "/" && atual(1) === "/") {
      while (!fimDaLinha()) avancar();
    } else if (c === "/" && atual(1) === "*") {
      pularComentarioDeBloco(pos);
    } else if (ehInicioPalavra(caractere())) {
      lerPalavra(inicio, pos);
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
        if (!ehAscii(caractere())) throw erroForaDoAscii(caractere(), pos);
        throw new ErroTranspilacao(
          `caractere ${mostrarCaractere(caractere())} não pertence à linguagem`,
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
