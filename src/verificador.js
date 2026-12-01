// Verificações depois da análise sintática: as restrições que a EBNF não
// mostra (veja docs/gramatica.md). Percorre a AST e lança um ErroTranspilacao
// no primeiro problema encontrado, na ordem do código-fonte.
import { ErroTranspilacao } from "./erro.js";

// Nomes usados pelo JavaScript gerado: não podem ser declarados nem receber atribuição.
const NOMES_DO_GERADO = new Set(["console", "process"]);

const ALVOS_VALIDOS = new Set(["Nome", "Indice", "Membro"]);

export function verificar(programa) {
  verificarEscopo(programa.comandos, null);
}

// Um escopo guarda os nomes declarados nele, cada um com o lexema da
// declaração ("bahea", "por_vida", "armengue" ou "parametro"), se está dentro
// de uma repetição (onde "abrir_o_gas" e "deu_reverterio" valem) e se está
// dentro de um "armengue" (onde "receba" vale). Por padrão, herda as duas
// marcas do pai; o corpo de um "armengue" começa fora de qualquer repetição.
// Como no JavaScript, um nome declarado num bloco vale no bloco inteiro,
// inclusive antes da declaração: por isso os nomes do bloco são juntados antes
// de verificar os comandos. Os parâmetros de um "armengue" são declarados no
// escopo do corpo dele.
function verificarEscopo(comandos, pai, { emRepeticao, emFuncao, parametros = [] } = {}) {
  const escopo = novoEscopo(pai, emRepeticao, emFuncao);
  for (const comando of comandos) {
    if (comando.tipo === "Declaracao") escopo.nomes.set(comando.nome.texto, comando.lexema);
    if (comando.tipo === "Funcao") escopo.nomes.set(comando.nome.texto, "armengue");
  }

  const declarados = new Set();
  for (const parametro of parametros) {
    verificarDeclaracao({ nome: parametro }, declarados);
    escopo.nomes.set(parametro.texto, "parametro");
  }
  for (const comando of comandos) {
    if (comando.tipo === "Declaracao") {
      verificarDeclaracao(comando, declarados);
      if (comando.valor !== null) verificarExpressao(comando.valor, escopo);
    } else if (comando.tipo === "Funcao") {
      verificarDeclaracao(comando, declarados);
      verificarEscopo(comando.corpo.comandos, escopo, {
        emRepeticao: false,
        emFuncao: true,
        parametros: comando.parametros,
      });
    } else {
      verificarComando(comando, escopo);
    }
  }
}

function novoEscopo(
  pai,
  emRepeticao = pai?.emRepeticao ?? false,
  emFuncao = pai?.emFuncao ?? false,
) {
  return { pai, nomes: new Map(), emRepeticao, emFuncao };
}

function verificarDeclaracao({ nome }, declarados) {
  if (NOMES_DO_GERADO.has(nome.texto)) {
    throw new ErroTranspilacao(
      `"${nome.texto}" é usado pelo JavaScript gerado e não pode ser declarado`,
      nome,
    );
  }
  if (declarados.has(nome.texto)) {
    throw new ErroTranspilacao(`"${nome.texto}" já foi declarado neste escopo`, nome);
  }
  declarados.add(nome.texto);
}

function verificarComando(comando, escopo) {
  switch (comando.tipo) {
    case "SeAmostrar":
      for (const argumento of comando.argumentos) verificarExpressao(argumento, escopo);
      break;
    case "Bloco":
      verificarEscopo(comando.comandos, escopo);
      break;
    case "ComandoExpressao":
      verificarExpressao(comando.expressao, escopo);
      break;
    case "Se":
      verificarExpressao(comando.condicao, escopo);
      verificarComando(comando.entao, escopo);
      if (comando.senao !== null) verificarComando(comando.senao, escopo);
      break;
    case "Salto":
      if (!escopo.emRepeticao) {
        throw new ErroTranspilacao(
          `"${comando.lexema}" só vale dentro de um "rame_rame" ou "arrodear"`,
          comando,
        );
      }
      break;
    case "Receba":
      if (!escopo.emFuncao) {
        throw new ErroTranspilacao('"receba" só vale dentro de um "armengue"', comando);
      }
      if (comando.valor !== null) verificarExpressao(comando.valor, escopo);
      break;
    case "RameRame":
      verificarExpressao(comando.condicao, escopo);
      verificarEscopo(comando.corpo.comandos, escopo, { emRepeticao: true });
      break;
    case "Arrodear":
      verificarArrodear(comando, escopo);
      break;
    default:
      throw new Error(`comando sem verificação: ${comando.tipo}`);
  }
}

// Como no JavaScript, a declaração da inicialização vale num escopo próprio,
// em volta do bloco: o bloco pode declarar de novo o mesmo nome.
function verificarArrodear({ inicio, condicao, atualizacao, corpo }, escopo) {
  const escopoDoArrodear = novoEscopo(escopo);
  if (inicio?.tipo === "Declaracao") {
    escopoDoArrodear.nomes.set(inicio.nome.texto, inicio.lexema);
    verificarDeclaracao(inicio, new Set());
    if (inicio.valor !== null) verificarExpressao(inicio.valor, escopoDoArrodear);
  } else if (inicio !== null) {
    verificarExpressao(inicio, escopoDoArrodear);
  }
  if (condicao !== null) verificarExpressao(condicao, escopoDoArrodear);
  if (atualizacao !== null) verificarExpressao(atualizacao, escopoDoArrodear);
  verificarEscopo(corpo.comandos, escopoDoArrodear, { emRepeticao: true });
}

function verificarExpressao(expressao, escopo) {
  switch (expressao.tipo) {
    case "Numero":
    case "String":
    case "Literal":
    case "Nome":
      break;
    case "Agrupamento":
      verificarExpressao(expressao.expressao, escopo);
      break;
    case "Quesito":
      verificarExpressao(expressao.pergunta, escopo);
      break;
    case "Lista":
      for (const item of expressao.itens) verificarExpressao(item, escopo);
      break;
    case "Objeto":
      verificarProtoRepetido(expressao);
      for (const { valor } of expressao.pares) verificarExpressao(valor, escopo);
      break;
    case "Unaria":
      verificarExpressao(expressao.operando, escopo);
      break;
    case "Binaria":
      verificarExpressao(expressao.esquerda, escopo);
      verificarExpressao(expressao.direita, escopo);
      break;
    case "Atribuicao":
      verificarAlvo(expressao.alvo, "atribuição", escopo);
      verificarExpressao(expressao.alvo, escopo);
      verificarExpressao(expressao.valor, escopo);
      break;
    case "Atualizacao":
      verificarAlvo(expressao.alvo, `"${expressao.operador}"`, escopo);
      verificarExpressao(expressao.alvo, escopo);
      break;
    case "Chamada":
      verificarExpressao(expressao.funcao, escopo);
      for (const argumento of expressao.argumentos) verificarExpressao(argumento, escopo);
      break;
    case "Indice":
      verificarExpressao(expressao.objeto, escopo);
      verificarExpressao(expressao.indice, escopo);
      break;
    case "Membro":
      verificarExpressao(expressao.objeto, escopo);
      break;
    default:
      throw new Error(`expressão sem verificação: ${expressao.tipo}`);
  }
}

// Chaves repetidas valem, como no JavaScript (fica o último valor), menos
// "__proto__": repetida, ela é erro de sintaxe no JavaScript gerado.
function verificarProtoRepetido(objeto) {
  const protos = objeto.pares.filter((par) => par.nome === "__proto__");
  if (protos.length > 1) {
    throw new ErroTranspilacao(
      'a chave "__proto__" não pode se repetir no mesmo objeto',
      protos[1],
    );
  }
}

// O alvo de uma atribuição ou de "++"/"--" tem que ser um nome, um índice ou
// um membro, mesmo entre parênteses, como no JavaScript. Um nome não pode ser
// constante nem um dos nomes usados pelo JavaScript gerado.
function verificarAlvo(alvo, operacao, escopo) {
  let dentro = alvo;
  while (dentro.tipo === "Agrupamento") dentro = dentro.expressao;
  if (!ALVOS_VALIDOS.has(dentro.tipo)) {
    throw new ErroTranspilacao(
      `alvo de ${operacao} tem que ser um nome, um índice ou um membro`,
      alvo,
    );
  }
  if (dentro.tipo !== "Nome") return;
  if (NOMES_DO_GERADO.has(dentro.texto)) {
    throw new ErroTranspilacao(
      `"${dentro.texto}" é usado pelo JavaScript gerado e não pode receber atribuição`,
      dentro,
    );
  }
  if (declaracaoDe(dentro.texto, escopo) === "por_vida") {
    throw new ErroTranspilacao(
      `"${dentro.texto}" é constante (por_vida) e não pode receber atribuição`,
      dentro,
    );
  }
}

// Devolve o lexema da declaração que vale para o nome no escopo dado, ou
// undefined se o nome não foi declarado no programa.
function declaracaoDe(nome, escopo) {
  for (let atual = escopo; atual !== null; atual = atual.pai) {
    if (atual.nomes.has(nome)) return atual.nomes.get(nome);
  }
  return undefined;
}
