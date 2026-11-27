// Analisador sintático descendente recursivo: uma função por regra da
// gramática sintática de docs/gramatica.md. Recebe os tokens e devolve a AST.
import * as ast from "./ast.js";
import { ErroTranspilacao } from "./erro.js";

export function analisarSintatico(tokens) {
  let atual = 0;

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
    return ast.programa(comandos);
  }

  // Comando = "se_amostrar" "(" [ Argumentos ] ")" ";" | ... ;
  function comando() {
    if (ehLexema("se_amostrar")) {
      const lexema = consumir();
      esperarSimbolo("(");
      const lista = ehSimbolo(")") ? [] : argumentos();
      esperarSimbolo(")", lista.length > 0 ? 'esperava "," ou ")"' : undefined);
      esperarPontoEVirgula();
      return ast.seAmostrar(lista, lexema);
    }
    throw new ErroTranspilacao("esperava um comando", token());
  }

  // Argumentos = Expressão { "," Expressão } ;
  function argumentos() {
    const lista = [expressao()];
    while (ehSimbolo(",")) {
      consumir();
      lista.push(expressao());
    }
    return lista;
  }

  // Expressão = Atribuição ; (por enquanto, só Primária)
  function expressao() {
    return primaria();
  }

  // Primária = Número | String | ... ;
  function primaria() {
    const t = token();
    if (t.tipo === "numero") return ast.numero(consumir().texto, t);
    if (t.tipo === "string") return ast.string(consumir().texto, t);
    if (t.tipo === "lexema" && t.valor === "se_amostrar") {
      throw new ErroTranspilacao('"se_amostrar" é um comando, não uma expressão', t);
    }
    throw new ErroTranspilacao("esperava uma expressão", t);
  }

  return programa();
}
