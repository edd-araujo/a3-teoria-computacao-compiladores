// Erro do transpilador: interrompe a transpilação no primeiro problema
// encontrado e aponta a linha e a coluna (começando em 1) do trecho.
export class ErroTranspilacao extends Error {
  constructor(descricao, { linha, coluna }) {
    super(`Vixe! Linha ${linha}, coluna ${coluna}: ${descricao}`);
    this.name = "ErroTranspilacao";
    this.descricao = descricao;
    this.linha = linha;
    this.coluna = coluna;
  }
}
