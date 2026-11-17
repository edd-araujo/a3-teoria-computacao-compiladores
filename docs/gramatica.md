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

Nos terminais, um espaço dentro de uma expressão-chave (ex.: `"se ligue"`) é exatamente um caractere de espaço.

## Gramática léxica

O analisador léxico lê o texto da esquerda para a direita e, em cada posição, ignora espaços e comentários e reconhece o token mais longo possível. Quando um lexema e um nome casam com o mesmo trecho, vale o lexema.

```ebnf
(* Espaços e comentários: ignorados entre tokens *)
Espaço           = " " | "\t" | "\r" | "\n" ;
Comentário       = "//" { qualquer caractere exceto "\n" }
                 | "/*" { qualquer caractere } "*/" ;

(* Lexemas, na grafia oficial *)
Lexema           = "se ligue" | "aonde" | "rame-rame" | "arrodear"
                 | "abrir o gás" | "deu revertério" | "armengue" | "receba"
                 | "bahêa" | "por vida" | "se amostrar" | "quesito"
                 | "rebocado" | "culhuda" | "vazio" ;

(* Nomes *)
Identificador    = InícioNome { InícioNome | Dígito } ;
InícioNome       = "a" | ... | "z" | "A" | ... | "Z" | "_" | "$" ;
Dígito           = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;

(* Literais *)
Número           = Dígito { Dígito } [ "." Dígito { Dígito } ] ;
String           = StringDupla | StringSimples ;
StringDupla      = '"' { CaractereDuplo | Escape } '"' ;
StringSimples    = "'" { CaractereSimples | Escape } "'" ;
CaractereDuplo   = qualquer caractere exceto '"', "\" e "\n" ;
CaractereSimples = qualquer caractere exceto "'", "\" e "\n" ;
Escape           = "\" ( '"' | "'" | "\" | "n" | "t" ) ;

(* Operadores e pontuação *)
Operador         = "+" | "-" | "*" | "/" | "%"
                 | "==" | "!=" | "<" | ">" | "<=" | ">="
                 | "&&" | "||" | "!"
                 | "=" | "+=" | "-=" | "*=" | "/=" | "%="
                 | "++" | "--" ;
Pontuação        = "(" | ")" | "{" | "}" | "[" | "]" | ";" | "," | ":" | "." ;
```

Restrições que a EBNF não mostra:

- **Lexemas de uma palavra** (`aonde`, `arrodear`, `armengue`, `receba`, `quesito`, `rebocado`, `culhuda`, `vazio`) não podem ser usados como nomes.
- **Palavras de dentro de expressões-chave** podem ser nomes. Por exemplo, `se` é um nome válido; `se ligue` é sempre o lexema.
- **Palavras reservadas do JavaScript** (`if`, `function`, `let`, `class` etc.) são erro de transpilação, seja como comando, seja como nome.
- **Prefixo `__baianol_`:** nomes que começam com ele são reservados ao transpilador e são erro de transpilação.
- **Caracteres fora do ASCII** só aparecem dentro de lexemas, strings e comentários.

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
                 | "abrir o gás" ";"
                 | "deu revertério" ";"
                 | "receba" [ Expressão ] ";"
                 | "se amostrar" "(" [ Argumentos ] ")" ";"
                 | Bloco
                 | Expressão ";" ;               (* não pode começar com "{" *)

Bloco            = "{" { Comando } "}" ;

Declaração       = "bahêa" Identificador [ "=" Expressão ]
                 | "por vida" Identificador "=" Expressão ;

Função           = "armengue" Identificador "(" [ Parâmetros ] ")" Bloco ;
Parâmetros       = Identificador { "," Identificador } ;

Se               = "se ligue" "(" Expressão ")" Bloco
                   [ "aonde" ( Bloco | Se ) ] ;  (* "aonde se ligue" = else if *)

RameRame         = "rame-rame" "(" Expressão ")" Bloco ;

Arrodear         = "arrodear" "(" [ Declaração | Expressão ] ";"
                                  [ Expressão ] ";"
                                  [ Expressão ] ")" Bloco ;

(* Expressões, da menor para a maior precedência *)
Expressão        = Atribuição ;
Atribuição       = OuLógico [ OpAtribuição Atribuição ] ;
OpAtribuição     = "=" | "+=" | "-=" | "*=" | "/=" | "%=" ;
OuLógico         = ELógico { "||" ELógico } ;
ELógico          = Igualdade { "&&" Igualdade } ;
Igualdade        = Relacional { ( "==" | "!=" ) Relacional } ;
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

Restrições que a EBNF não mostra (verificadas depois da análise sintática):

- **Alvo de atribuição e de `++`/`--`:** tem que ser um nome, um índice (`lista[0]`) ou um membro (`obj.nome`). `1 = x;` é erro.
- **Constantes:** um nome declarado com `por vida` não pode receber atribuição.
- **`receba`:** só vale dentro de um `armengue`.
- **`abrir o gás` e `deu revertério`:** só valem dentro de `rame-rame` ou `arrodear`.
- **`{` no início de comando:** sempre abre um bloco, como no JavaScript. Um objeto solto como comando precisa de parênteses: `({"a": 1});`.

## Gramática do arquivo `.bnl.json`

Um arquivo do subdialeto JSON contém um único valor. É a gramática do JSON padrão com os literais trocados por lexemas. Só valores fixos são aceitos (sem nomes, operações nem chamadas) e não há comentários.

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

## Tradução para JavaScript

| baianol#                                                        | JavaScript gerado                                                     |
| --------------------------------------------------------------- | --------------------------------------------------------------------- |
| `bahêa x = 1;`                                                  | `let x = 1;`                                                          |
| `por vida y = 2;`                                               | `const y = 2;`                                                        |
| `se ligue (c) { ... } aonde se ligue (d) { ... } aonde { ... }` | `if (c) { ... } else if (d) { ... } else { ... }`                     |
| `rame-rame (c) { ... }`                                         | `while (c) { ... }`                                                   |
| `arrodear (bahêa i = 0; i < n; i++) { ... }`                    | `for (let i = 0; i < n; i++) { ... }`                                 |
| `abrir o gás;` / `deu revertério;`                              | `break;` / `continue;`                                                |
| `armengue f(a, b) { receba a + b; }`                            | `function f(a, b) { return a + b; }`                                  |
| `se amostrar("x =", x);`                                        | `console.log("x =", x);`                                              |
| `quesito("Nome?")`                                              | chamada da função auxiliar de leitura síncrona (prefixo `__baianol_`) |
| `rebocado` / `culhuda` / `vazio`                                | `true` / `false` / `null`                                             |
| expressões, listas e objetos                                    | o mesmo texto, com os lexemas trocados                                |

## Exemplo de derivação

O comando `se ligue (x > 1) { se amostrar(x); }` se deriva assim:

```
Comando
→ Se
→ "se ligue" "(" Expressão ")" Bloco
→ "se ligue" "(" Relacional ")" Bloco                    (Atribuição → … → Relacional)
→ "se ligue" "(" Aditiva ">" Aditiva ")" Bloco
→ "se ligue" "(" Identificador ">" Número ")" Bloco      (Aditiva → … → Primária)
→ "se ligue" "(" "x" ">" "1" ")" "{" Comando "}"
→ "se ligue" "(" "x" ">" "1" ")" "{" "se amostrar" "(" Argumentos ")" ";" "}"
→ "se ligue" "(" "x" ">" "1" ")" "{" "se amostrar" "(" "x" ")" ";" "}"
```
