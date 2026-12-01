// Nós da árvore sintática abstrata (AST): objetos simples com o campo `tipo`
// e a posição de origem (`linha` e `coluna`).

// `usaQuesito` diz se o programa chama quesito (e precisa da função auxiliar).
export function programa(comandos, usaQuesito) {
  return { tipo: "Programa", comandos, usaQuesito, linha: 1, coluna: 1 };
}

export function seAmostrar(argumentos, { linha, coluna }) {
  return { tipo: "SeAmostrar", argumentos, linha, coluna };
}

export function numero(texto, { linha, coluna }) {
  return { tipo: "Numero", texto, linha, coluna };
}

export function string(texto, { linha, coluna }) {
  return { tipo: "String", texto, linha, coluna };
}

export function declaracao(lexema, nome, valor, { linha, coluna }) {
  return { tipo: "Declaracao", lexema, nome, valor, linha, coluna };
}

export function nome(texto, { linha, coluna }) {
  return { tipo: "Nome", texto, linha, coluna };
}

// rebocado, culhuda ou vazio.
export function literal(lexema, { linha, coluna }) {
  return { tipo: "Literal", lexema, linha, coluna };
}

// A posição de uma operação binária é a do operando da esquerda.
export function binaria(operador, esquerda, direita) {
  return {
    tipo: "Binaria",
    operador,
    esquerda,
    direita,
    linha: esquerda.linha,
    coluna: esquerda.coluna,
  };
}

export function unaria(operador, operando, { linha, coluna }) {
  return { tipo: "Unaria", operador, operando, linha, coluna };
}

// Expressão entre parênteses, mantida para o JavaScript gerado ter os mesmos parênteses.
export function agrupamento(expressao, { linha, coluna }) {
  return { tipo: "Agrupamento", expressao, linha, coluna };
}

// Expressão usada como comando, como `x = 1;` ou `console.log(x);`.
export function comandoExpressao(expressao) {
  return { tipo: "ComandoExpressao", expressao, linha: expressao.linha, coluna: expressao.coluna };
}

// A posição de uma atribuição é a do alvo.
export function atribuicao(operador, alvo, valor) {
  return { tipo: "Atribuicao", operador, alvo, valor, linha: alvo.linha, coluna: alvo.coluna };
}

// `alvo++` ou `alvo--`.
export function atualizacao(operador, alvo) {
  return { tipo: "Atualizacao", operador, alvo, linha: alvo.linha, coluna: alvo.coluna };
}

export function chamada(funcao, argumentos) {
  return { tipo: "Chamada", funcao, argumentos, linha: funcao.linha, coluna: funcao.coluna };
}

export function indice(objeto, indice) {
  return { tipo: "Indice", objeto, indice, linha: objeto.linha, coluna: objeto.coluna };
}

export function membro(objeto, nome) {
  return { tipo: "Membro", objeto, nome, linha: objeto.linha, coluna: objeto.coluna };
}

export function bloco(comandos, { linha, coluna }) {
  return { tipo: "Bloco", comandos, linha, coluna };
}

// `senao` é o ramo do "aonde": um Bloco, outro Se (aonde se_ligue) ou null.
export function se(condicao, entao, senao, { linha, coluna }) {
  return { tipo: "Se", condicao, entao, senao, linha, coluna };
}

export function rameRame(condicao, corpo, { linha, coluna }) {
  return { tipo: "RameRame", condicao, corpo, linha, coluna };
}

// "abrir_o_gas" ou "deu_reverterio": sai da repetição ou pula para a próxima volta.
export function salto(lexema, { linha, coluna }) {
  return { tipo: "Salto", lexema, linha, coluna };
}

// `inicio` é uma Declaracao, uma expressão ou null; `condicao` e `atualizacao`
// são expressões ou null.
export function arrodear(inicio, condicao, atualizacao, corpo, { linha, coluna }) {
  return { tipo: "Arrodear", inicio, condicao, atualizacao, corpo, linha, coluna };
}

// Lista do subdialeto JSON: `[1, x + 1]`.
export function lista(itens, { linha, coluna }) {
  return { tipo: "Lista", itens, linha, coluna };
}

// Objeto do subdialeto JSON: `{"nome": "Ed"}`. Cada par tem a chave (uma
// String entre aspas duplas, como está no programa), o nome da propriedade
// (a chave com os escapes já trocados) e o valor.
export function objeto(pares, { linha, coluna }) {
  return { tipo: "Objeto", pares, linha, coluna };
}

export function par(chave, nome, valor) {
  return { tipo: "Par", chave, nome, valor, linha: chave.linha, coluna: chave.coluna };
}

// `armengue nome(parametros) { corpo }`: `nome` e cada parâmetro são nós Nome.
export function funcao(nome, parametros, corpo, { linha, coluna }) {
  return { tipo: "Funcao", nome, parametros, corpo, linha, coluna };
}

// `receba valor;` ou `receba;` (valor null).
export function receba(valor, { linha, coluna }) {
  return { tipo: "Receba", valor, linha, coluna };
}

// `quesito(pergunta)`.
export function quesito(pergunta, { linha, coluna }) {
  return { tipo: "Quesito", pergunta, linha, coluna };
}
