// Função auxiliar de leitura que o JavaScript gerado inclui quando o programa
// usa `quesito` (veja "Entrada e saída" em docs/especificacao.md).
import { PREFIXO_RESERVADO } from "./lexemas.js";

export const NOME_QUESITO = `${PREFIXO_RESERVADO}quesito`;

// O texto desta função vai para o JavaScript gerado (com `toString()`), então
// ela não pode usar nada deste módulo. Ela roda no mesmo escopo do programa,
// onde `Buffer`, `String`, `Atomics` etc. podem ser nomes do programa: por isso
// só usa `process`, que o programa não pode declarar nem receber atribuição,
// e pega o resto com `process.getBuiltinModule`, que funciona tanto em script
// quanto em módulo ES.
//
// A leitura é síncrona: lê a entrada padrão (descritor 0) com fs.readSync até
// achar uma quebra de linha e guarda o que sobrar para a próxima chamada.
function criarQuesito() {
  const fs = process.getBuiltinModule("node:fs");
  const { Buffer } = process.getBuiltinModule("node:buffer");
  const QUEBRA_DE_LINHA = 10;
  const RETORNO_DE_CARRO = 13; // vem antes da quebra de linha no Windows
  let guardado = Buffer.alloc(0);
  let acabou = false;
  let esperar = null;

  function lerMais() {
    const pedaco = Buffer.alloc(4096);
    for (;;) {
      try {
        const lidos = fs.readSync(0, pedaco, 0, pedaco.length, null);
        if (lidos === 0) acabou = true;
        else guardado = Buffer.concat([guardado, pedaco.subarray(0, lidos)]);
        return;
      } catch (erro) {
        if (erro.code === "EOF" || erro.code === "EBADF") {
          acabou = true;
          return;
        }
        if (erro.code !== "EAGAIN") throw erro;
        // Entrada sem bloqueio (alguns terminais): espera 10 ms e tenta de novo.
        esperar ??= process
          .getBuiltinModule("node:vm")
          .runInNewContext(
            "() => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10)",
          );
        esperar();
      }
    }
  }

  return (pergunta) => {
    process.stdout.write(`${pergunta}`);
    let fim = guardado.indexOf(QUEBRA_DE_LINHA);
    while (fim === -1 && !acabou) {
      lerMais();
      fim = guardado.indexOf(QUEBRA_DE_LINHA);
    }
    if (fim === -1) {
      if (guardado.length === 0) return null;
      fim = guardado.length;
    }
    const tamanho = fim > 0 && guardado[fim - 1] === RETORNO_DE_CARRO ? fim - 1 : fim;
    const linha = guardado.subarray(0, tamanho).toString("utf8");
    guardado = guardado.subarray(fim + 1);
    return linha;
  };
}

export const FUNCAO_QUESITO = `// Função auxiliar do quesito: escreve a pergunta e lê uma linha da entrada padrão.
const ${NOME_QUESITO} = (${criarQuesito})();`;
