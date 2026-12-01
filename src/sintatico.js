// Analisador sintático descendente recursivo: uma função por regra da
// gramática sintática de docs/gramatica.md. Recebe os tokens e devolve a AST.
import * as ast from "./ast.js";
import { ErroTranspilacao } from "./erro.js";

const OPERADORES_ATRIBUICAO = ["=", "+=", "-=", "*=", "/=", "%="];

const erroLexemaComoNome = (token) =>
  new ErroTranspilacao(
    `"${token.valor}" é um lexema do baianol# e não pode ser usado como nome`,
    token,
  );

const ERRO_FUNCAO_ANONIMA =
  'o baianol# não tem função anônima: o "armengue" precisa de um nome, como em "armengue soma(a, b) { ... }"';

const erroLexemaEmExpressao = (token) => {
  if (token.valor === "se_amostrar") {
    return new ErroTranspilacao('"se_amostrar" é um comando, não uma expressão', token);
  }
  if (token.valor === "armengue") return new ErroTranspilacao(ERRO_FUNCAO_ANONIMA, token);
  return new ErroTranspilacao(`"${token.valor}" não pode aparecer dentro de uma expressão`, token);
};

export function analisarSintatico(tokens) {
  return analisador(tokens).programa();
}

// Analisa uma única Expressão no começo dos tokens (ex.: o valor de um arquivo
// .bnl.json) e devolve o nó e o token logo depois dela, sem exigir o fim.
export function analisarExpressao(tokens) {
  const { expressao, token } = analisador(tokens);
  return { expressao: expressao(), proximo: token() };
}

// As regras da gramática sintática, todas sobre a mesma posição nos tokens.
function analisador(tokens) {
  let atual = 0;
  let usaQuesito = false;

  const token = () => tokens[atual];
  const ehSimbolo = (valor) => token().tipo === "simbolo" && token().valor === valor;
  const ehLexema = (valor) => token().tipo === "lexema" && token().valor === valor;
  const consumir = () => tokens[atual++];

  function esperarSimbolo(valor, descricao = `esperava "${valor}"`) {
    if (!ehSimbolo(valor)) throw new ErroTranspilacao(descricao, token());
    return consumir();
  }

  // O ";" faltando é apontado logo depois do token anterior, onde ele deveria estar.
  function esperarPontoEVirgula() {
    if (!ehSimbolo(";")) throw new ErroTranspilacao('esperava ";"', tokens[atual - 1].fim);
    return consumir();
  }

  // Programa = { Comando } ;
  function programa() {
    const comandos = [];
    while (token().tipo !== "fim") comandos.push(comando());
    return ast.programa(comandos, usaQuesito);
  }

  // Comando = Declaração ";" | Função | Se | ... | "receba" [ Expressão ] ";"
  //        | "se_amostrar" "(" [ Argumentos ] ")" ";"
  //        | Bloco | Expressão ";" | ... ;
  function comando() {
    if (ehLexema("se_amostrar")) {
      const lexema = consumir();
      const lista = chamada();
      esperarPontoEVirgula();
      return ast.seAmostrar(lista, lexema);
    }
    if (ehLexema("armengue")) return funcao();
    if (ehLexema("receba")) {
      const lexema = consumir();
      const valor = ehSimbolo(";") ? null : expressao();
      esperarPontoEVirgula();
      return ast.receba(valor, lexema);
    }
    if (ehLexema("se_ligue")) return se();
    if (ehLexema("rame_rame")) return rameRame();
    if (ehLexema("arrodear")) return arrodear();
    if (ehLexema("abrir_o_gas") || ehLexema("deu_reverterio")) {
      const lexema = consumir();
      esperarPontoEVirgula();
      return ast.salto(lexema.valor, lexema);
    }
    if (ehLexema("aonde")) {
      throw new ErroTranspilacao(
        '"aonde" precisa vir logo depois do bloco de um "se_ligue"',
        token(),
      );
    }
    if (ehSimbolo("{")) return bloco();
    if (ehLexema("bahea") || ehLexema("por_vida")) {
      const no = declaracao();
      esperarPontoEVirgula();
      return no;
    }
    const no = ast.comandoExpressao(expressao());
    esperarPontoEVirgula();
    return no;
  }

  // Bloco = "{" { Comando } "}" ;
  function bloco() {
    const abertura = esperarSimbolo("{");
    const comandos = [];
    while (!ehSimbolo("}") && token().tipo !== "fim") comandos.push(comando());
    esperarSimbolo("}");
    return ast.bloco(comandos, abertura);
  }

  // Função = "armengue" Identificador "(" [ Parâmetros ] ")" Bloco ;
  // Parâmetros = Identificador { "," Identificador } ;
  function funcao() {
    const lexema = consumir();
    if (ehSimbolo("(")) throw new ErroTranspilacao(ERRO_FUNCAO_ANONIMA, lexema);
    const nome = identificador();
    esperarSimbolo("(");
    const parametros = ehSimbolo(")") ? [] : separadosPorVirgula(identificador);
    esperarSimbolo(")", parametros.length > 0 ? 'esperava "," ou ")"' : undefined);
    const corpo = blocoDe('"armengue" precisa de um bloco entre { }');
    return ast.funcao(nome, parametros, corpo, lexema);
  }

  // Se = "se_ligue" "(" Expressão ")" Bloco [ "aonde" ( Bloco | Se ) ] ;
  function se() {
    const lexema = consumir();
    esperarSimbolo("(");
    const condicao = expressao();
    esperarSimbolo(")");
    const entao = blocoDe('"se_ligue" precisa de um bloco entre { }');
    let senao = null;
    if (ehLexema("aonde")) {
      consumir();
      senao = ehLexema("se_ligue")
        ? se()
        : blocoDe('"aonde" precisa de um bloco entre { } ou de "se_ligue"');
    }
    return ast.se(condicao, entao, senao, lexema);
  }

  // RameRame = "rame_rame" "(" Expressão ")" Bloco ;
  function rameRame() {
    const lexema = consumir();
    esperarSimbolo("(");
    const condicao = expressao();
    esperarSimbolo(")");
    const corpo = blocoDe('"rame_rame" precisa de um bloco entre { }');
    return ast.rameRame(condicao, corpo, lexema);
  }

  // Arrodear = "arrodear" "(" [ Declaração | Expressão ] ";"
  //                            [ Expressão ] ";"
  //                            [ Expressão ] ")" Bloco ;
  function arrodear() {
    const lexema = consumir();
    esperarSimbolo("(");
    let inicio = null;
    if (ehLexema("bahea") || ehLexema("por_vida")) inicio = declaracao();
    else if (!ehSimbolo(";")) inicio = expressao();
    esperarPontoEVirgula();
    const condicao = ehSimbolo(";") ? null : expressao();
    esperarPontoEVirgula();
    const atualizacao = ehSimbolo(")") ? null : expressao();
    esperarSimbolo(")");
    const corpo = blocoDe('"arrodear" precisa de um bloco entre { }');
    return ast.arrodear(inicio, condicao, atualizacao, corpo, lexema);
  }

  // Bloco obrigatório depois de um lexema: sem "{", o erro explica o motivo.
  function blocoDe(descricao) {
    if (!ehSimbolo("{")) throw new ErroTranspilacao(descricao, token());
    return bloco();
  }

  // Declaração = "bahea" Identificador [ "=" Expressão ]
  //            | "por_vida" Identificador "=" Expressão ;
  function declaracao() {
    const lexema = consumir();
    const nome = identificador();
    let valor = null;
    if (ehSimbolo("=")) {
      consumir();
      valor = expressao();
    } else if (lexema.valor === "por_vida") {
      throw new ErroTranspilacao('"por_vida" precisa de um valor: esperava "="', token());
    }
    return ast.declaracao(lexema.valor, nome, valor, lexema);
  }

  // Identificador: um nome. Um lexema no lugar de um nome é erro com o motivo.
  function identificador() {
    if (token().tipo === "lexema") throw erroLexemaComoNome(token());
    if (token().tipo !== "nome") throw new ErroTranspilacao("esperava um nome", token());
    const t = consumir();
    return ast.nome(t.valor, t);
  }

  // Chamada = "(" [ Argumentos ] ")" ; devolve a lista de argumentos.
  function chamada() {
    esperarSimbolo("(");
    const lista = ehSimbolo(")") ? [] : argumentos();
    esperarSimbolo(")", lista.length > 0 ? 'esperava "," ou ")"' : undefined);
    return lista;
  }

  // Argumentos = Expressão { "," Expressão } ;
  const argumentos = () => separadosPorVirgula(expressao);

  // Regra { "," Regra } : devolve a lista dos nós.
  function separadosPorVirgula(regra) {
    const lista = [regra()];
    while (ehSimbolo(",")) {
      consumir();
      lista.push(regra());
    }
    return lista;
  }

  // Expressão = Atribuição ;
  function expressao() {
    return atribuicao();
  }

  // Atribuição = OuLógico [ OpAtribuição Atribuição ] ;
  // OpAtribuição = "=" | "+=" | "-=" | "*=" | "/=" | "%=" ;
  // Associa à direita: o valor é outra Atribuição. O alvo é conferido nas verificações.
  function atribuicao() {
    const alvo = ouLogico();
    if (OPERADORES_ATRIBUICAO.some(ehSimbolo)) {
      const operador = consumir().valor;
      return ast.atribuicao(operador, alvo, atribuicao());
    }
    return alvo;
  }

  // Regra binária que associa à esquerda: Operando { Operador Operando } ;
  function binariaEsquerda(operadores, operando) {
    let esquerda = operando();
    while (token().tipo === "simbolo" && operadores.includes(token().valor)) {
      const operador = consumir().valor;
      esquerda = ast.binaria(operador, esquerda, operando());
    }
    return esquerda;
  }

  // OuLógico = ELógico { "||" ELógico } ;
  const ouLogico = () => binariaEsquerda(["||"], eLogico);
  // ELógico = Igualdade { "&&" Igualdade } ;
  const eLogico = () => binariaEsquerda(["&&"], igualdade);
  // Igualdade = Relacional { ( "==" | "!=" | "===" | "!==" ) Relacional } ;
  const igualdade = () => binariaEsquerda(["==", "!=", "===", "!=="], relacional);
  // Relacional = Aditiva { ( "<" | ">" | "<=" | ">=" ) Aditiva } ;
  const relacional = () => binariaEsquerda(["<", ">", "<=", ">="], aditiva);
  // Aditiva = Multiplicativa { ( "+" | "-" ) Multiplicativa } ;
  const aditiva = () => binariaEsquerda(["+", "-"], multiplicativa);
  // Multiplicativa = Unária { ( "*" | "/" | "%" ) Unária } ;
  const multiplicativa = () => binariaEsquerda(["*", "/", "%"], unaria);

  // Unária = ( "!" | "-" ) Unária | Pós-fixa ;
  function unaria() {
    if (ehSimbolo("!") || ehSimbolo("-")) {
      const operador = consumir();
      return ast.unaria(operador.valor, unaria(), operador);
    }
    return posFixa();
  }

  // Pós-fixa = Primária { Chamada | Índice | Membro } [ "++" | "--" ] ;
  // Índice = "[" Expressão "]" ; Membro = "." Identificador ;
  function posFixa() {
    let no = primaria();
    for (;;) {
      if (ehSimbolo("(")) {
        no = ast.chamada(no, chamada());
      } else if (ehSimbolo("[")) {
        consumir();
        const dentro = expressao();
        esperarSimbolo("]");
        no = ast.indice(no, dentro);
      } else if (ehSimbolo(".")) {
        consumir();
        no = ast.membro(no, identificador());
      } else {
        break;
      }
    }
    if (ehSimbolo("++") || ehSimbolo("--")) no = ast.atualizacao(consumir().valor, no);
    return no;
  }

  // Primária = Número | String | "rebocado" | "culhuda" | "vazio" | Identificador
  //          | "quesito" "(" Expressão ")" | Lista | Objeto | "(" Expressão ")" ;
  function primaria() {
    const t = token();
    if (t.tipo === "numero") return ast.numero(consumir().texto, t);
    if (t.tipo === "string") return ast.string(consumir().texto, t);
    if (t.tipo === "nome") return identificador();
    if (["rebocado", "culhuda", "vazio"].some(ehLexema)) return ast.literal(consumir().valor, t);
    if (ehSimbolo("[")) return lista();
    if (ehSimbolo("{")) return objeto();
    if (ehSimbolo("(")) {
      consumir();
      const dentro = expressao();
      esperarSimbolo(")");
      return ast.agrupamento(dentro, t);
    }
    if (ehLexema("quesito")) return quesito();
    if (t.tipo === "lexema") throw erroLexemaEmExpressao(t);
    throw new ErroTranspilacao("esperava uma expressão", t);
  }

  // Alternativa de Primária: "quesito" "(" Expressão ")" ; a pergunta é o único argumento.
  function quesito() {
    const lexema = consumir();
    esperarSimbolo("(", '"quesito" precisa de parênteses: esperava "("');
    if (ehSimbolo(")")) {
      throw new ErroTranspilacao('"quesito" precisa de um argumento: a pergunta', token());
    }
    const pergunta = expressao();
    if (ehSimbolo(",")) {
      throw new ErroTranspilacao('"quesito" recebe um argumento só: a pergunta', token());
    }
    esperarSimbolo(")");
    usaQuesito = true;
    return ast.quesito(pergunta, lexema);
  }

  // Lista = "[" [ Expressão { "," Expressão } ] "]" ;
  function lista() {
    const abertura = consumir();
    const itens = ehSimbolo("]") ? [] : argumentos();
    esperarSimbolo("]", itens.length > 0 ? 'esperava "," ou "]"' : undefined);
    return ast.lista(itens, abertura);
  }

  // Objeto = "{" [ Par { "," Par } ] "}" ;
  function objeto() {
    const abertura = consumir();
    const pares = ehSimbolo("}") ? [] : separadosPorVirgula(par);
    esperarSimbolo("}", pares.length > 0 ? 'esperava "," ou "}"' : undefined);
    return ast.objeto(pares, abertura);
  }

  // Par = StringDupla ":" Expressão ;
  function par() {
    const t = token();
    if (t.tipo !== "string" || !t.texto.startsWith('"')) {
      throw new ErroTranspilacao("a chave do objeto tem que ser uma string entre aspas duplas", t);
    }
    const chave = ast.string(consumir().texto, t);
    esperarSimbolo(":");
    return ast.par(chave, t.valor, expressao());
  }

  return { programa, expressao, token };
}
