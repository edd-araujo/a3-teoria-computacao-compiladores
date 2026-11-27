// Interface pública do transpilador baianol# → JavaScript.
import { analisarLexico } from "./lexico.js";
import { analisarSintatico } from "./sintatico.js";
import { gerarJavaScript } from "./gerador.js";

export { ErroTranspilacao } from "./erro.js";

// Devolve o texto gerado a partir do código-fonte ou lança um
// ErroTranspilacao no primeiro erro encontrado.
export function transpilar(fonte, { tipo = "programa" } = {}) {
  if (tipo !== "programa") throw new TypeError(`tipo de transpilação desconhecido: ${tipo}`);
  return gerarJavaScript(analisarSintatico(analisarLexico(fonte)));
}
