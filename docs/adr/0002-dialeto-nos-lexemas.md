# O dialeto soteropolitano fica nos lexemas; a estrutura é a do JavaScript

A ementa pede que "a gramática da linguagem deve obedecer ao dialeto soteropolitano" e, ao mesmo tempo, que o baianol# tenha "uma gramática compatível com o javascript". Decidimos que o dialeto aparece só nos lexemas, escolhidos no Dicionário Baianês pelo significado. A estrutura segue a do JavaScript: blocos com `{ }`, comandos terminados em `;` e operadores simbólicos (`&&`, `||`, `!`, aritméticos e de comparação). Assim, a gramática fica próxima da do JavaScript, a transpilação é direta e a precedência de operadores é a mesma dos dois lados.

## Opções consideradas

- **Estrutura de frase falada** (blocos abertos e fechados por expressões, sem `{ }` nem `;`): mais fiel ao "dialeto", mas cansativa de escrever e afasta a gramática da do JavaScript.
- **Mistura** (lexemas mais alguns delimitadores do dialeto, como uma expressão que fecha bloco): foi a primeira escolha, abandonada quando decidimos usar `{ }` e `;`.
- **Operadores lógicos como lexemas** (ex.: `mais` para "e"): descartado para não complicar a precedência nas regras gramaticais.

## Consequências

- Para o baianol# não virar "JavaScript com algumas palavras trocadas", as palavras reservadas do JavaScript (`if`, `function` etc.) não são aceitas em nenhum lugar do código-fonte.
- Se o professor entender "obedecer ao dialeto" como estrutura de frase, esta é a decisão a reabrir.
