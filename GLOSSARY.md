# baianol#

Linguagem de programação com vocabulário do baianês soteropolitano, transpilada para JavaScript que executa no Node.js. Projeto da A3 de Teoria da Computação e Compiladores.

## Linguagem

**baianol#**:
A linguagem fonte do projeto, com gramática compatível com JavaScript e palavras-chave tiradas do Dicionário Baianês.
_Evite_: baianês (é o dialeto falado, não a linguagem), baianol

**Dialeto da equipe**:
O conjunto de lexemas escolhidos pela equipe e o papel que cada um tem na gramática do baianol#.
_Evite_: versão, sabor

**Lexema**:
Palavra ou expressão do Dicionário Baianês adotada como palavra-chave do baianol#, com um papel que combina com o seu significado no dicionário.
_Evite_: palavra reservada, keyword (fora de trechos de código)

**Grafia oficial**:
A única forma escrita aceita de um lexema: o título do verbete em minúsculas, sem acentos, sem `!` ou `?` e com espaços e hífens trocados por `_` (ex.: "Abrir o Gás" → `abrir_o_gas`).
_Evite_: variante, forma alternativa

**Expressão-chave**:
Lexema que vem de um verbete com mais de uma palavra, escrito como uma palavra só, com as partes ligadas por `_` (ex.: "Se ligue!" → `se_ligue`, "Rame-rame" → `rame_rame`).
_Evite_: frase, palavra composta

**Palavra reservada do JavaScript**:
Palavra que o JavaScript reserva para a própria linguagem ou proíbe como nome (ex.: `if`, `let`, `true`, `eval`). Não é aceita em nenhum lugar do código-fonte do baianol#.
_Evite_: palavra-chave do JavaScript, keyword

**Subdialeto JSON**:
A sintaxe de dados do baianol# para objetos e listas, usada tanto dentro de programas quanto sozinha num arquivo de dados que vira JSON padrão.
_Evite_: JSON baiano, modo JSON

## Fontes

**Dicionário Baianês**:
O dicionário online indicado na ementa, única fonte permitida de lexemas. Cópia dos verbetes em `docs/pesquisa/dicionario-baianes.md`.
_Evite_: dicionário do baianês, glossário (este arquivo é o glossário)

**Verbete**:
Uma entrada do Dicionário Baianês: título e significado.
_Evite_: entrada, palavra do dicionário

## Transpilação

**Transpilação**:
A tradução de um programa baianol# para código JavaScript equivalente.
_Evite_: compilação (exceto ao falar da disciplina), tradução
