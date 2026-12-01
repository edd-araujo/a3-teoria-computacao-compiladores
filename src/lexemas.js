// Tabela de lexemas do baianol#: a grafia oficial de cada lexema e o
// JavaScript que ele gera. É a fonte da verdade do código (veja docs/lexemas.md).
export const LEXEMAS = new Map([
  ["se_ligue", "if"],
  ["aonde", "else"],
  ["rame_rame", "while"],
  ["arrodear", "for"],
  ["abrir_o_gas", "break"],
  ["deu_reverterio", "continue"],
  ["armengue", "function"],
  ["receba", "return"],
  ["bahea", "let"],
  ["por_vida", "const"],
  ["se_amostrar", "console.log"],
  ["quesito", null], // vira a chamada da função auxiliar de leitura (prefixo __baianol_)
  ["rebocado", "true"],
  ["culhuda", "false"],
  ["vazio", "null"],
]);

// Prefixo dos nomes que o JavaScript gerado usa (ex.: a função auxiliar de quesito).
export const PREFIXO_RESERVADO = "__baianol_";
