// Nós da árvore sintática abstrata (AST): objetos simples com o campo `tipo`
// e a posição de origem (`linha` e `coluna`).

export function programa(comandos) {
  return { tipo: "Programa", comandos, linha: 1, coluna: 1 };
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
