# Especificação do baianol#

Decisões de projeto da linguagem baianol# e do transpilador para JavaScript. Os termos seguem o [`GLOSSARY.md`](../GLOSSARY.md). Os lexemas estão em [`docs/lexemas.md`](lexemas.md) e as decisões mais difíceis de reverter, em [`docs/adr/`](adr/).

## Recursos da linguagem

O baianol# cobre um subconjunto do JavaScript:

- variáveis (`bahea`) e constantes (`por_vida`);
- números, strings, booleanos (`rebocado`, `culhuda`) e nulo (`vazio`);
- operadores aritméticos, de comparação e lógicos, com os mesmos símbolos e a mesma precedência do JavaScript (`+ - * / %`, `== != === !== < > <= >=`, `&& || !`, atribuição);
- condição (`se_ligue`, `aonde`, `aonde se_ligue`);
- repetição com condição (`rame_rame`) e com contador (`arrodear`), com `abrir_o_gas` e `deu_reverterio`;
- funções declaradas com nome (`armengue`) e retorno (`receba`);
- escrita na tela (`se_amostrar`) e leitura do usuário (`quesito`);
- listas e objetos, escritos no subdialeto JSON.

Ficam de fora: classes, `async`/`await`, módulos, exceções, funções anônimas, arrow functions, `for...of`/`for...in`, `switch`, `do...while`, template strings, o `+` unário, `++`/`--` antes do nome (só existem depois: `i++`) e os operadores `?:` (ternário), `**`, `??`, `?.` e bit a bit (`& | ^ ~ << >> >>>`).

## Biblioteca padrão

A biblioteca padrão é a do JavaScript. Os objetos e funções globais do JavaScript podem ser usados como nomes comuns, e os métodos e propriedades dos valores também:

- conversão: `Number(quesito("Idade? "))`, `parseInt(texto)`, `String(x)`;
- matemática: `Math.floor(x)`, `Math.random()`;
- listas e strings: `lista.push(1)`, `lista.length`, `texto.toUpperCase()`.

Não existe lexema para essas funções: nenhum verbete do Dicionário Baianês tem um significado que combine com elas. `console.log` também funciona, mas a forma do baianol# é `se_amostrar`.

## Estrutura

O dialeto soteropolitano aparece nos lexemas; a estrutura é a do JavaScript (veja o [ADR 0002](adr/0002-dialeto-nos-lexemas.md)):

- blocos entre `{ }`;
- comandos terminados em `;`;
- `arrodear` só tem a forma clássica de três partes: `arrodear (bahea i = 0; i < 10; i++) { ... }`;
- `armengue` só declara funções com nome: `armengue soma(a, b) { receba a + b; }`;
- `se_ligue`, `aonde`, `rame_rame` e `arrodear` exigem bloco com `{ }`, mesmo quando o corpo tem um comando só;
- `se_amostrar(...)` é um comando, não uma expressão.

As regras completas, em EBNF, estão em [`docs/gramatica.md`](gramatica.md).

## Lexemas

Veja o [ADR 0003](adr/0003-lexemas-em-snake-case-sem-acentos.md).

- Cada lexema tem uma única grafia oficial: o título do verbete em minúsculas, sem acentos, sem `!` ou `?` e com espaços e hífens trocados por `_` (ex.: `se_ligue`, `abrir_o_gas`, `bahea`).
- O casamento é exato. Escrever o lexema na forma do dicionário, com acentos ou espaços (`bahêa`, `se ligue`, `abrir o gás`), é erro, e a mensagem mostra a grafia oficial: `Vixe! Linha 1, coluna 1: escreva "bahea", sem acento`.
- `rame-rame` com hífen não é tratado como erro de grafia, porque é uma subtração válida (`rame - rame`). O lexema é sempre `rame_rame`.
- `aonde se_ligue` (o "senão, se") são dois lexemas seguidos e podem ter quebra de linha entre eles.

## Nomes (identificadores)

- Só caracteres ASCII: letras, dígitos, `_` e `$`, sem começar com dígito.
- Uma palavra é lida inteira: se for igual a um lexema, é o lexema; senão, é um nome. Por isso as partes de uma expressão-chave podem ser nomes (`se`, `vida`, `gas`), mas `se_ligue` é sempre o lexema.
- Um nome igual a um lexema com outra caixa (`Bahea`, `SE_LIGUE`) é erro, e a mensagem mostra a grafia oficial.
- As **palavras reservadas do JavaScript** são erro em qualquer lugar do código-fonte, seja como comando, como nome ou depois de `.` (use `mapa["delete"]` em vez de `mapa.delete`). A lista:
  - `break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with`;
  - as do modo estrito: `implements interface let package private protected public static yield`, mais `await`;
  - os nomes que o modo estrito ou um `let` no início do programa não deixam declarar: `eval arguments undefined NaN Infinity`.
- Nomes que começam com `__baianol_` são reservados ao transpilador (é o prefixo da função auxiliar de `quesito` no JavaScript gerado) e também são erro de transpilação.
- `console` e `process` são usados pelo JavaScript gerado (`se_amostrar` vira `console.log`, e a função auxiliar de `quesito` lê a entrada pelo `process`). Eles podem ser usados (`console.log(x)`), mas declarar um deles (com `bahea`, `por_vida`, `armengue` ou como parâmetro) ou atribuir a ele é erro de transpilação. Sem essa regra, `bahea console = 1;` quebraria todo `se_amostrar` do programa.

## Números, strings e comentários

- Números inteiros e decimais, com expoente opcional, como no JSON: `42`, `3.14`, `1e3`, `2.5E-4`. Não há zero à esquerda (`007` é erro), nem ponto sem dígito dos dois lados (`.5` e `5.`).
- Strings entre aspas duplas (`"..."`) ou simples (`'...'`), sem quebra de linha (`\n` ou `\r`) dentro. Não há template strings.
- Escapes de string: os do JSON (`\" \\ \/ \b \f \n \r \t \uXXXX`) e `\'`.
- Comentários de linha (`//`) e de bloco (`/* */`), como no JavaScript.
- Caracteres fora do ASCII (como acentos) só aparecem dentro de strings e comentários.
- O BOM (U+FEFF, que alguns editores salvam no início de arquivos "UTF-8 com BOM") é ignorado quando está no início do arquivo, como o Node.js faz nos arquivos `.js`, e não conta coluna. Em qualquer outro lugar, é um caractere fora do ASCII. Vale também para os arquivos `.bnl.json`.

## Entrada e saída

- `se_amostrar(...)` aceita vários valores, como `console.log`: `se_amostrar("Total:", x);`
- `quesito(pergunta)` é uma expressão: escreve a pergunta na tela exatamente como foi passada, sem acrescentar quebra de linha, espera a resposta do usuário e devolve o texto digitado. Ex.: `bahea nome = quesito("Qual seu nome? ");`
- A leitura do `quesito` é síncrona: o programa para até a resposta chegar, sem `async`/`await` (que ficam fora do baianol#). Funciona no terminal e com a entrada redirecionada (ex.: `echo Ed | node arquivo.js`). Quando a entrada acaba, devolve `vazio`.
- Enquanto há entrada, `quesito` devolve texto, mesmo que o usuário digite um número. Para fazer contas com a resposta, converta: `Number(quesito("Idade? "))`.

## Subdialeto JSON

Veja o [ADR 0001](adr/0001-subdialeto-json.md). Resumo:

- mantém a pontuação do JSON (`{ } [ ] : ,`) e strings entre aspas duplas;
- `true`, `false` e `null` são escritos `rebocado`, `culhuda` e `vazio`;
- serve dentro de programas (vira objetos e arrays do JavaScript) e sozinho em arquivos `.bnl.json` (vira um arquivo `.json` padrão);
- as chaves de objeto são sempre strings entre aspas duplas;
- dentro de programas, os valores podem ser expressões (`[x, y + 1]`); em arquivos `.bnl.json`, só valores fixos, como no JSON;
- qualquer JSON válido, com `true`, `false` e `null` trocados pelos lexemas e no máximo 300 níveis de listas e objetos um dentro do outro, é um arquivo `.bnl.json` válido; o que o JSON não aceita (o escape `\'`, caracteres de controle crus nas strings, `- 1` com espaço) também é erro no `.bnl.json`.

## Transpilador

- Escrito em JavaScript, sem dependências externas.
- Etapas feitas à mão: analisador léxico, analisador sintático descendente recursivo, árvore sintática abstrata (AST), verificações depois da análise sintática e gerador de código JavaScript.
- Uso: `node baianol.js arquivo.bnl` gera `arquivo.js`; com `--rodar`, também executa o resultado no Node.js. Arquivos `.bnl.json` geram `.json` (o `--rodar` só vale para `.bnl`).
- **Todo programa aceito gera JavaScript que carrega sem erro de sintaxe.** O JavaScript gerado começa com `"use strict";`, para se comportar igual em qualquer pasta, e as verificações de [`docs/gramatica.md`](gramatica.md) recusam antes o que o modo estrito recusaria (declaração repetida, `abrir_o_gas` fora de repetição etc.).
- Mensagens de erro em português, com o prefixo `Vixe!` (do Dicionário Baianês), linha e coluna. Ex.: `Vixe! Linha 3, coluna 7: esperava ";"`. Linhas e colunas começam em 1. `\n`, `\r\n` e `\r` sozinho contam, cada um, como uma quebra de linha, como no JavaScript.
- Num erro de caractere (`fora do ASCII só pode aparecer...` ou `não pertence à linguagem`), um caractere invisível aparece pelo código, sem aspas: `Vixe! Linha 1, coluna 16: caractere U+00A0 fora do ASCII só pode aparecer dentro de strings e comentários`. Contam como invisíveis os caracteres de formatação (`\p{Cf}`, como U+200B e U+FEFF), os espaços que não são o espaço comum (`\p{Zs}`, como U+00A0) e os caracteres de controle (`\p{Cc}`, inclusive os do ASCII, como U+0007 e U+007F). O código tem 4 dígitos hexadecimais em maiúsculas, ou mais fora do plano básico (`U+E0001`). Os outros caracteres aparecem entre aspas (`caractere "ç"`). Esses caracteres costumam chegar ao copiar código de um PDF, de slides ou de uma página web.

## Programas de demonstração

Os 3 programas em baianol# que vão no relatório, com as transpilações em JavaScript, são os de [`exemplos/`](../exemplos/):

- `exemplos/fatorial.bnl`;
- `exemplos/adivinhacao.bnl`;
- `exemplos/feira.bnl`.

Juntos, eles cobrem os recursos da linguagem. O `exemplos/cardapio.bnl.json` mostra o subdialeto JSON em arquivo.
