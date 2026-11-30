// Interface pública do transpilador baianol# → JavaScript.
import { analisarLexico } from "./lexico.js";
import { analisarSintatico } from "./sintatico.js";
import { verificar } from "./verificador.js";
import { gerarJavaScript } from "./gerador.js";
import { analisarArquivoJSON, gerarJSON } from "./arquivo-json.js";

export { ErroTranspilacao } from "./erro.js";

// Devolve o texto gerado a partir do código-fonte ou lança um
// ErroTranspilacao no primeiro erro encontrado.
// Com tipo "json", a fonte é um arquivo .bnl.json e o texto gerado é JSON padrão.
export function transpilar(fonte, { tipo = "programa" } = {}) {
  if (tipo === "json") {
    const valor = analisarArquivoJSON(analisarLexico(fonte, { comentarios: false }));
    return gerarJSON(valor);
  }
  if (tipo !== "programa") throw new TypeError(`tipo de transpilação desconhecido: ${tipo}`);
  const programa = analisarSintatico(analisarLexico(fonte));
  verificar(programa);
  return gerarJavaScript(programa);
}
