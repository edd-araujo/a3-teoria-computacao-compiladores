# Subdialeto JSON: uma sintaxe de dados usada dentro e fora dos programas

A ementa exige que o baianol# tenha "um subdialeto para JSON", sem dizer o que isso significa. Decidimos que o subdialeto JSON é uma única sintaxe de literais de objetos e listas, que serve em dois lugares: dentro de programas baianol# (vira objetos e arrays do JavaScript) e sozinha em arquivos de dados `.bnl.json` (vira um arquivo `.json` padrão). A sintaxe mantém a pontuação do JSON (`{ } [ ] : ,` e strings entre aspas duplas) e troca só `true`, `false` e `null` por lexemas do Dicionário Baianês. Assim, uma única sintaxe atende às duas leituras plausíveis da ementa (com a restrição de só aceitar valores fixos no arquivo de dados), e os dados continuam reconhecíveis como JSON.

## Opções consideradas

- **Só literais dentro de programas:** atende a ementa de forma mínima, mas não mostra um "subdialeto" usável por conta própria.
- **Só um formato de arquivo de dados separado:** fica desligado da linguagem e duplica gramática.
- **Trocar também chaves e colchetes por expressões:** mais "baiano", mas difícil de ler e de explicar como JSON.

## Consequências

- Se o professor esperar outra leitura de "subdialeto para JSON", esta é a decisão a reabrir.
