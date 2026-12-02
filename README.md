# A3 - Teoria da Computação e Compiladores

Transpilador da linguagem **baianol#** para JavaScript. O baianol# é uma linguagem de programação com vocabulário do baianês soteropolitano, e os programas transpilados executam no Node.js.

## Índice

- [Informações acadêmicas](#informações-acadêmicas)
- [Integrantes](#integrantes)
- [O que a ementa pede](#o-que-a-ementa-pede)
- [Exemplo](#exemplo)
- [A linguagem](#a-linguagem)
- [Uso](#uso)
- [Documentação](#documentação)
- [Status](#status)

## Informações acadêmicas

- **Faculdade:** UNIFACS - Universidade Salvador
- **Curso:** _Ciência da Computação_
- **Disciplina:** Teoria da Computação e Compiladores
- **Orientador:** Wellington Lacerda
- **Semestre:** 2026.2
- **Entrega:** 02/12/2026

## Integrantes

- Edioelson Júnior A. B. Teixeira - 1272318423 (líder)
- Jorge Eduardo P. O. Filho - 12724126154
- João Paulo Souza Fontes - 12724113272
- João Luiz Nunes Neto - 12724114136
- Iuri Freire Estrela de Almeida - 12724141707
- Mateus Rebouças Guirra - 12724135176

As tarefas de cada integrante ficam registradas nas [issues](https://github.com/edd-araujo/a3-teoria-computacao-compiladores/issues) e no relatório.

## O que a ementa pede

- Um transpilador de baianol# para JavaScript, escrito em JavaScript, para que os programas executem no Node.js.
- Lexemas extraídos do [Dicionário Baianês](https://acarajeedeliciasdabahia.com.br/dicionario-baianes/), com um uso próprio na gramática, escolhido pela equipe.
- Gramática compatível com o JavaScript e que obedeça ao dialeto soteropolitano.
- Um subdialeto para JSON.
- Relatório com os integrantes e o líder, as tarefas de cada um, a descrição do transpilador, os lexemas e as regras gramaticais, mais 3 programas em baianol# com as transpilações em JavaScript.

## Exemplo

```
por_vida nome = quesito("Qual seu nome? ");
se_amostrar("Colé,", nome);

armengue fatorial(n) {
  se_ligue (n <= 1) {
    receba 1;
  } aonde {
    receba n * fatorial(n - 1);
  }
}

arrodear (bahea i = 0; i < 5; i++) {
  se_ligue (i == 3) { abrir_o_gas; }
  se_amostrar(i, fatorial(i));
}
```

O transpilador gera este JavaScript (a função auxiliar `__baianol_quesito`, que lê uma linha da entrada padrão, fica no topo do arquivo e foi omitida aqui):

```js
"use strict";

const __baianol_quesito = (function criarQuesito() {
  // ...
})();

const nome = __baianol_quesito("Qual seu nome? ");
console.log("Colé,", nome);
function fatorial(n) {
  if (n <= 1) {
    return 1;
  } else {
    return n * fatorial(n - 1);
  }
}
for (let i = 0; i < 5; i++) {
  if (i == 3) {
    break;
  }
  console.log(i, fatorial(i));
}
```

## A linguagem

- A estrutura é a do JavaScript: blocos entre `{ }`, comandos terminados em `;` e os mesmos operadores, com a mesma precedência.
- O dialeto soteropolitano aparece nos lexemas, todos tirados do [Dicionário Baianês](https://acarajeedeliciasdabahia.com.br/dicionario-baianes/) e escolhidos pelo significado (ex.: `rame_rame`, de "Rame-rame", "coisa repetitiva", vira o `while`).
- Os lexemas são escritos em minúsculas, sem acentos e com `_` no lugar dos espaços e hífens (ex.: "Abrir o Gás" → `abrir_o_gas`).
- As palavras reservadas do JavaScript (`if`, `function`, `let` etc.) não são aceitas no código-fonte.
- Os valores são números, strings (entre aspas simples ou duplas), booleanos, nulo, listas e objetos. Os comentários são os do JavaScript: de linha (`//`) e de bloco (`/* */`).
- A biblioteca padrão é a do JavaScript: `Number`, `Math.floor`, `lista.push`, `texto.length` etc. funcionam como nomes comuns.
- O subdialeto JSON escreve objetos e listas com a pontuação do JSON, trocando `true`, `false` e `null` por `rebocado`, `culhuda` e `vazio`. Serve dentro dos programas e sozinho em arquivos `.bnl.json`.

| baianol#                                | JavaScript                         |
| --------------------------------------- | ---------------------------------- |
| `se_ligue` / `aonde` / `aonde se_ligue` | `if` / `else` / `else if`          |
| `rame_rame` / `arrodear`                | `while` / `for`                    |
| `abrir_o_gas` / `deu_reverterio`        | `break` / `continue`               |
| `armengue` / `receba`                   | `function` / `return`              |
| `bahea` / `por_vida`                    | `let` / `const`                    |
| `se_amostrar` / `quesito`               | `console.log` / leitura do usuário |
| `rebocado` / `culhuda` / `vazio`        | `true` / `false` / `null`          |

## Uso

Requer o [Node.js](https://nodejs.org/) 24 ou mais novo. O transpilador não tem dependências externas.

```sh
# Gera programa.js a partir de programa.bnl
node baianol.js programa.bnl

# Gera e executa no Node.js
node baianol.js programa.bnl --rodar

# Converte um arquivo do subdialeto JSON em dados.json
node baianol.js dados.bnl.json
```

Os erros saem em português, com o prefixo `Vixe!`, linha e coluna:

```
Vixe! Linha 3, coluna 7: esperava ";"
```

A pasta [`exemplos/`](exemplos/) tem programas prontos para rodar, com a saída esperada de cada um:

```sh
node baianol.js exemplos/feira.bnl --rodar
```

Para rodar os testes, instale as dependências de desenvolvimento e use o `npm test`:

```sh
npm ci
npm test
```

A CI também roda o ESLint e o Prettier. Para conferir antes de abrir um pull request:

```sh
npm run lint           # ESLint
npm run format:check   # confere a formatação
npm run format         # corrige a formatação
```

## Documentação

- [Relatório](docs/relatorio.md) ([PDF](docs/relatorio.pdf)): integrantes e tarefas, descrição do transpilador, lexemas, gramática e os 3 programas de demonstração com as transpilações.
- [Especificação](docs/especificacao.md): recursos da linguagem, regras de escrita e comportamento do transpilador.
- [Lexemas](docs/lexemas.md): cada lexema, o verbete do Dicionário Baianês de onde saiu e o JavaScript que gera.
- [Gramática](docs/gramatica.md): regras gramaticais do baianol# e do subdialeto JSON.
- [Glossário](GLOSSARY.md): os termos usados no projeto.
- [ADRs](docs/adr/): as decisões de projeto mais difíceis de reverter.
- [Pesquisa do Dicionário Baianês](docs/pesquisa/dicionario-baianes.md): os verbetes considerados na escolha dos lexemas.

## Status

- [x] Especificação da linguagem, lexemas e gramática
- [x] Analisador léxico
- [x] Analisador sintático e AST
- [x] Gerador de código JavaScript
- [x] Subdialeto JSON (`.bnl.json`)
- [x] 3 programas de demonstração
- [x] [Relatório](docs/relatorio.md)
