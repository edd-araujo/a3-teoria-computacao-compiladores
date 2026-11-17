# Especificação do baianol#

Decisões de projeto da linguagem baianol# e do transpilador para JavaScript. Os termos seguem o [`GLOSSARY.md`](../GLOSSARY.md). Os lexemas estão em [`docs/lexemas.md`](lexemas.md) e as decisões mais difíceis de reverter, em [`docs/adr/`](adr/).

## Recursos da linguagem

O baianol# cobre um subconjunto do JavaScript:

- variáveis (`bahêa`) e constantes (`por vida`);
- números, strings, booleanos (`rebocado`, `culhuda`) e nulo (`vazio`);
- operadores aritméticos, de comparação e lógicos, com os mesmos símbolos e a mesma precedência do JavaScript (`+ - * / %`, `== != < > <= >=`, `&& || !`, atribuição);
- condição (`se ligue`, `aonde`, `aonde se ligue`);
- repetição com condição (`rame-rame`) e com contador (`arrodear`), com `abrir o gás` e `deu revertério`;
- funções declaradas com nome (`armengue`) e retorno (`receba`);
- escrita na tela (`se amostrar`) e leitura do usuário (`quesito`);
- listas e objetos, escritos no subdialeto JSON.

Ficam de fora: classes, `async`/`await`, módulos, exceções, funções anônimas, arrow functions, `for...of`/`for...in` e template strings.

## Estrutura

O dialeto soteropolitano aparece nos lexemas; a estrutura é a do JavaScript (veja o [ADR 0002](adr/0002-dialeto-nos-lexemas.md)):

- blocos entre `{ }`;
- comandos terminados em `;`;
- `arrodear` só tem a forma clássica de três partes: `arrodear (bahêa i = 0; i < 10; i++) { ... }`;
- `armengue` só declara funções com nome: `armengue soma(a, b) { receba a + b; }`.
- `se ligue`, `aonde`, `rame-rame` e `arrodear` exigem bloco com `{ }`, mesmo quando o corpo tem um comando só.
- `se amostrar(...)` é um comando, não uma expressão.

As regras completas, em EBNF, estão em [`docs/gramatica.md`](gramatica.md).

## Lexemas

- Cada lexema tem uma única grafia oficial: o título do verbete em minúsculas, com os acentos e sem `!` ou `?`.
- O casamento é exato: maiúsculas, acentos e espaços têm que bater com a grafia oficial.
- Expressões-chave (lexemas com mais de uma palavra) são reconhecidas inteiras. Quando duas leituras são possíveis, vale a mais longa.
- As palavras-chave do JavaScript (`if`, `function`, `let` etc.) não são aceitas no código-fonte.

## Nomes (identificadores)

- Só caracteres ASCII: letras, dígitos, `_` e `$`, sem começar com dígito.
- Um nome pode ser uma palavra que aparece dentro de uma expressão-chave (ex.: `se`, de `se ligue`). O analisador léxico tenta primeiro a expressão-chave mais longa e, se ela não casar, lê um nome.
- Um nome igual a uma palavra reservada do JavaScript (ex.: `class`, `let`) é erro de transpilação.
- Nomes que começam com `__baianol_` são reservados ao transpilador (é o prefixo da função auxiliar de `quesito` no JavaScript gerado) e também são erro de transpilação.

## Strings e comentários

- Strings entre aspas duplas (`"..."`) ou simples (`'...'`). Não há template strings.
- Comentários de linha (`//`) e de bloco (`/* */`), como no JavaScript.

## Entrada e saída

- `se amostrar(...)` aceita vários valores, como `console.log`: `se amostrar("Total:", x);`
- `quesito(pergunta)` é uma expressão: mostra a pergunta, espera a resposta do usuário e devolve o texto digitado. Ex.: `bahêa nome = quesito("Qual seu nome?");`
- A leitura do `quesito` é síncrona: o programa para até a resposta chegar, sem `async`/`await` (que ficam fora do baianol#). Funciona no terminal e com a entrada redirecionada (ex.: `echo Ed | node arquivo.js`). Quando a entrada acaba, devolve `vazio`.

## Subdialeto JSON

Veja o [ADR 0001](adr/0001-subdialeto-json.md). Resumo:

- mantém a pontuação do JSON (`{ } [ ] : ,`) e strings entre aspas duplas;
- `true`, `false` e `null` são escritos `rebocado`, `culhuda` e `vazio`;
- serve dentro de programas (vira objetos e arrays do JavaScript) e sozinho em arquivos `.bnl.json` (vira um arquivo `.json` padrão);
- as chaves de objeto são sempre strings entre aspas duplas;
- dentro de programas, os valores podem ser expressões (`[x, y + 1]`); em arquivos `.bnl.json`, só valores fixos, como no JSON.

## Transpilador

- Escrito em JavaScript, sem dependências externas.
- Etapas feitas à mão: analisador léxico, analisador sintático descendente recursivo, árvore sintática abstrata (AST) e gerador de código JavaScript.
- Uso: `node baianol.js arquivo.bnl` gera `arquivo.js`; com `--rodar`, também executa o resultado no Node.js. Arquivos `.bnl.json` geram `.json`.
- Mensagens de erro em baianês, com linha e coluna. Ex.: `Vixe! Linha 3, coluna 7: esperava ";"`.

## Em aberto

- Os 3 programas de demonstração que vão no relatório (a decidir com a equipe).
