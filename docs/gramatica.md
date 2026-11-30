# Gramática do baianol#

Regras gramaticais do baianol# em EBNF, seguindo as decisões de [`docs/especificacao.md`](especificacao.md) e os lexemas de [`docs/lexemas.md`](lexemas.md). A gramática tem duas partes: a **léxica** (como o texto vira tokens) e a **sintática** (como os tokens formam programas). No fim, está a gramática dos arquivos do subdialeto JSON.

## Notação

| Notação         | Significado                   |
| --------------- | ----------------------------- |
| `Regra = ... ;` | definição de uma regra        |
| `"texto"`       | terminal: o texto exato       |
| `A B`           | A seguido de B                |
| `A \| B`        | A ou B                        |
| `[ A ]`         | A opcional (zero ou uma vez)  |
| `{ A }`         | A repetido zero ou mais vezes |
| `( A )`         | agrupamento                   |
| `(* ... *)`     | comentário                    |

## Gramática léxica

O analisador léxico lê o texto da esquerda para a direita e, em cada posição, ignora espaços e comentários e reconhece o token mais longo possível. Uma palavra (letras, dígitos, `_` e `$`) é lida inteira: se for igual a um lexema, é o lexema; senão, é um nome.

```ebnf
(* Espaços e comentários: ignorados entre tokens *)
Espaço           = " " | "\t" | "\r" | "\n" ;
Comentário       = "//" { qualquer caractere exceto "\n" e "\r" }
                 | "/*" { qualquer caractere } "*/" ;

(* Lexemas, na grafia oficial *)
Lexema           = "se_ligue" | "aonde" | "rame_rame" | "arrodear"
                 | "abrir_o_gas" | "deu_reverterio" | "armengue" | "receba"
                 | "bahea" | "por_vida" | "se_amostrar" | "quesito"
                 | "rebocado" | "culhuda" | "vazio" ;

(* Nomes *)
Identificador    = InícioNome { InícioNome | Dígito } ;
InícioNome       = "a" | ... | "z" | "A" | ... | "Z" | "_" | "$" ;
Dígito           = "0" | DígitoNãoZero ;
DígitoNãoZero    = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;

(* Literais *)
Número           = Inteiro [ "." Dígito { Dígito } ] [ Expoente ] ;
Inteiro          = "0" | DígitoNãoZero { Dígito } ;
Expoente         = ( "e" | "E" ) [ "+" | "-" ] Dígito { Dígito } ;
String           = StringDupla | StringSimples ;
StringDupla      = '"' { CaractereDuplo | Escape } '"' ;
StringSimples    = "'" { CaractereSimples | Escape } "'" ;
CaractereDuplo   = qualquer caractere exceto '"', "\", "\n" e "\r" ;
CaractereSimples = qualquer caractere exceto "'", "\", "\n" e "\r" ;
Escape           = "\" ( '"' | "'" | "\" | "/" | "b" | "f" | "n" | "r" | "t"
                       | "u" Hexa Hexa Hexa Hexa ) ;
Hexa             = Dígito | "a" | ... | "f" | "A" | ... | "F" ;

(* Operadores e pontuação *)
Operador         = "+" | "-" | "*" | "/" | "%"
                 | "==" | "!=" | "===" | "!==" | "<" | ">" | "<=" | ">="
                 | "&&" | "||" | "!"
                 | "=" | "+=" | "-=" | "*=" | "/=" | "%="
                 | "++" | "--" ;
Pontuação        = "(" | ")" | "{" | "}" | "[" | "]" | ";" | "," | ":" | "." ;
```

Restrições que a EBNF não mostra:

- **Lexemas** não podem ser usados como nomes.
- **Partes de expressões-chave** podem ser nomes. Por exemplo, `se` e `vida` são nomes válidos; `se_ligue` e `por_vida` são sempre lexemas.
- **Grafia do dicionário:** um lexema escrito com acentos ou espaços (`bahêa`, `se ligue`, `abrir o gás`) é erro, e a mensagem mostra a grafia oficial. `rame-rame` com hífen é a subtração `rame - rame`, não um erro de grafia.
- **Outra caixa:** um nome igual a um lexema quando se ignora maiúsculas e minúsculas (`Bahea`, `SE_LIGUE`) é erro, e a mensagem mostra a grafia oficial.
- **Palavras reservadas do JavaScript** (lista em [`docs/especificacao.md`](especificacao.md#nomes-identificadores)) são erro de transpilação em qualquer lugar: como comando, como nome ou depois de `.`.
- **Prefixo `__baianol_`:** nomes que começam com ele são reservados ao transpilador e são erro de transpilação.
- **Zero à esquerda:** um número não pode começar com `0` seguido de outro dígito (`007` é erro).
- **Caracteres fora do ASCII** só aparecem dentro de strings e comentários.
- **BOM:** o U+FEFF no início do arquivo é ignorado e não conta coluna (o primeiro caractere depois dele é linha 1, coluna 1). Em qualquer outro lugar, é um caractere fora do ASCII. Vale também para os arquivos `.bnl.json`.
- **Linhas e colunas** começam em 1. `\n`, `\r\n` e `\r` sozinho contam, cada um, como uma quebra de linha.

## Gramática sintática

As regras de expressão vão da menor precedência (atribuição) para a maior (expressões primárias), na mesma ordem do JavaScript. Todos os operadores binários associam à esquerda; a atribuição associa à direita.

```ebnf
Programa         = { Comando } ;

(* Comandos *)
Comando          = Declaração ";"
                 | Função
                 | Se
                 | RameRame
                 | Arrodear
                 | "abrir_o_gas" ";"
                 | "deu_reverterio" ";"
                 | "receba" [ Expressão ] ";"
                 | "se_amostrar" "(" [ Argumentos ] ")" ";"
                 | Bloco
                 | Expressão ";" ;               (* não pode começar com "{" *)

Bloco            = "{" { Comando } "}" ;

Declaração       = "bahea" Identificador [ "=" Expressão ]
                 | "por_vida" Identificador "=" Expressão ;

Função           = "armengue" Identificador "(" [ Parâmetros ] ")" Bloco ;
Parâmetros       = Identificador { "," Identificador } ;

Se               = "se_ligue" "(" Expressão ")" Bloco
                   [ "aonde" ( Bloco | Se ) ] ;  (* "aonde se_ligue" = else if *)

RameRame         = "rame_rame" "(" Expressão ")" Bloco ;

Arrodear         = "arrodear" "(" [ Declaração | Expressão ] ";"
                                  [ Expressão ] ";"
                                  [ Expressão ] ")" Bloco ;

(* Expressões, da menor para a maior precedência *)
Expressão        = Atribuição ;
Atribuição       = OuLógico [ OpAtribuição Atribuição ] ;
OpAtribuição     = "=" | "+=" | "-=" | "*=" | "/=" | "%=" ;
OuLógico         = ELógico { "||" ELógico } ;
ELógico          = Igualdade { "&&" Igualdade } ;
Igualdade        = Relacional { ( "==" | "!=" | "===" | "!==" ) Relacional } ;
Relacional       = Aditiva { ( "<" | ">" | "<=" | ">=" ) Aditiva } ;
Aditiva          = Multiplicativa { ( "+" | "-" ) Multiplicativa } ;
Multiplicativa   = Unária { ( "*" | "/" | "%" ) Unária } ;
Unária           = ( "!" | "-" ) Unária
                 | Pós-fixa ;
Pós-fixa         = Primária { Chamada | Índice | Membro } [ "++" | "--" ] ;
Chamada          = "(" [ Argumentos ] ")" ;
Índice           = "[" Expressão "]" ;
Membro           = "." Identificador ;
Argumentos       = Expressão { "," Expressão } ;

Primária         = Número
                 | String
                 | "rebocado" | "culhuda" | "vazio"
                 | Identificador
                 | "quesito" "(" Expressão ")"
                 | Lista
                 | Objeto
                 | "(" Expressão ")" ;

(* Subdialeto JSON dentro de programas *)
Lista            = "[" [ Expressão { "," Expressão } ] "]" ;
Objeto           = "{" [ Par { "," Par } ] "}" ;
Par              = StringDupla ":" Expressão ;
```

Restrições que a EBNF não mostra (verificadas depois da análise sintática). Com elas, todo programa aceito gera JavaScript que carrega sem erro de sintaxe no modo estrito:

- **Alvo de atribuição e de `++`/`--`:** tem que ser um nome, um índice (`lista[0]`) ou um membro (`obj.nome`). `1 = x;` é erro.
- **Constantes:** um nome declarado com `por_vida` não pode receber atribuição.
- **`console` e `process`:** são usados pelo JavaScript gerado e não podem ser declarados (com `bahea`, `por_vida`, `armengue` ou como parâmetro) nem receber atribuição (motivo em [`docs/especificacao.md`](especificacao.md#nomes-identificadores)).
- **Declaração repetida:** um nome não pode ser declarado duas vezes no mesmo escopo (o mesmo bloco ou o corpo do mesmo `armengue`), seja com `bahea`, `por_vida` ou `armengue`. Os parâmetros de um `armengue` contam como declarados no corpo dele e não podem se repetir (`armengue f(a, a)` é erro). Declarar de novo num bloco interno vale.
- **`receba`:** só vale dentro de um `armengue`.
- **`abrir_o_gas` e `deu_reverterio`:** só valem dentro de um `rame_rame` ou `arrodear` do mesmo `armengue`. Uma repetição de fora não conta dentro de um `armengue` declarado nela.
- **Chave `"__proto__"` repetida:** um objeto não pode ter a chave `"__proto__"` mais de uma vez (contando as grafias com escape, como `"\u005f_proto__"`), porque o JavaScript recusa isso no modo estrito. As outras chaves podem se repetir, e fica o último valor.
- **`{` no início de comando:** sempre abre um bloco, como no JavaScript. Um objeto solto como comando precisa de parênteses: `({"a": 1});`.

## Gramática do arquivo `.bnl.json`

Um arquivo do subdialeto JSON contém um único valor. É a gramática do JSON padrão com os literais trocados por lexemas: qualquer JSON válido, com `true`, `false` e `null` trocados por `rebocado`, `culhuda` e `vazio`, é um arquivo válido. Só valores fixos são aceitos (sem nomes, operações nem chamadas) e não há comentários.

```ebnf
ArquivoJSON      = ValorJSON ;
ValorJSON        = ObjetoJSON
                 | ListaJSON
                 | StringDupla
                 | [ "-" ] Número
                 | "rebocado" | "culhuda" | "vazio" ;
ObjetoJSON       = "{" [ ParJSON { "," ParJSON } ] "}" ;
ParJSON          = StringDupla ":" ValorJSON ;
ListaJSON        = "[" [ ValorJSON { "," ValorJSON } ] "]" ;
```

Restrições que a EBNF não mostra, para o arquivo ficar igual ao JSON padrão:

- **`-` colado no número:** o sinal de um número negativo vem logo antes do primeiro dígito, sem espaço nem quebra de linha (`-1`; `- 1` é erro).
- **Strings:** só entre aspas duplas, com os escapes do JSON. O escape `\'` do baianol# é erro, e um caractere de controle (U+0000 a U+001F, como o TAB) cru dentro da string também: escreva o escape (`\t`, `\u0001`).
- **Profundidade:** listas e objetos podem ficar um dentro do outro até 300 níveis. Mais fundo é erro, para a análise não estourar a pilha do Node.js. Fora isso, qualquer JSON válido, com os lexemas no lugar de `true`, `false` e `null`, é aceito.

## Transpilação para JavaScript

| baianol#                                                        | JavaScript gerado                                                     |
| --------------------------------------------------------------- | --------------------------------------------------------------------- |
| início do programa                                              | `"use strict";`                                                       |
| `bahea x = 1;`                                                  | `let x = 1;`                                                          |
| `por_vida y = 2;`                                               | `const y = 2;`                                                        |
| `se_ligue (c) { ... } aonde se_ligue (d) { ... } aonde { ... }` | `if (c) { ... } else if (d) { ... } else { ... }`                     |
| `rame_rame (c) { ... }`                                         | `while (c) { ... }`                                                   |
| `arrodear (bahea i = 0; i < n; i++) { ... }`                    | `for (let i = 0; i < n; i++) { ... }`                                 |
| `abrir_o_gas;` / `deu_reverterio;`                              | `break;` / `continue;`                                                |
| `armengue f(a, b) { receba a + b; }`                            | `function f(a, b) { return a + b; }`                                  |
| `se_amostrar("x =", x);`                                        | `console.log("x =", x);`                                              |
| `quesito("Nome? ")`                                             | chamada da função auxiliar de leitura síncrona (prefixo `__baianol_`) |
| `rebocado` / `culhuda` / `vazio`                                | `true` / `false` / `null`                                             |
| expressões, listas e objetos                                    | o mesmo texto, com os lexemas trocados                                |

## Exemplo de derivação

O comando `se_ligue (x > 1) { se_amostrar(x); }` se deriva assim:

```
Comando
→ Se
→ "se_ligue" "(" Expressão ")" Bloco
→ "se_ligue" "(" Relacional ")" Bloco                    (Atribuição → … → Relacional)
→ "se_ligue" "(" Aditiva ">" Aditiva ")" Bloco
→ "se_ligue" "(" Identificador ">" Número ")" Bloco      (Aditiva → … → Primária)
→ "se_ligue" "(" "x" ">" "1" ")" "{" Comando "}"
→ "se_ligue" "(" "x" ">" "1" ")" "{" "se_amostrar" "(" Argumentos ")" ";" "}"
→ "se_ligue" "(" "x" ">" "1" ")" "{" "se_amostrar" "(" "x" ")" ";" "}"
```
