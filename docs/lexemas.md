# Lexemas do baianol#

Os lexemas do dialeto da equipe, cada um com o papel que tem na linguagem e o verbete do Dicionário Baianês de onde veio. Os verbetes estão copiados em [`docs/pesquisa/dicionario-baianes.md`](pesquisa/dicionario-baianes.md) (fonte: https://acarajeedeliciasdabahia.com.br/dicionario-baianes/, acesso em 2026-11-07).

## Regras de escrita

- Cada lexema tem uma única **grafia oficial**: o título do verbete em minúsculas, sem acentos, sem `!` ou `?` e com espaços e hífens trocados por `_` (veja o [ADR 0003](adr/0003-lexemas-em-snake-case-sem-acentos.md)). Ex.: "Abrir o Gás" → `abrir_o_gas`, "Bahêa" → `bahea`.
- O analisador léxico só aceita a grafia oficial exata. Escrever o lexema com acentos ou espaços (`bahêa`, `se ligue`) ou com outra caixa (`Bahea`, `SE_LIGUE`) é erro, e a mensagem mostra a grafia oficial.
- Lexemas com mais de uma palavra (expressões-chave) são escritos como uma palavra só, com `_`. As partes soltas continuam livres para nomes: `se`, `vida` e `gas` são nomes; `se_ligue`, `por_vida` e `abrir_o_gas` são sempre lexemas.
- O "senão, se" é escrito com dois lexemas seguidos: `aonde se_ligue`.
- As palavras reservadas do JavaScript (`if`, `function`, `let` etc.) não são aceitas em nenhum lugar do código-fonte. A lista completa está em [`docs/especificacao.md`](especificacao.md#nomes-identificadores).

## Tabela

| Lexema           | Papel                      | JavaScript gerado          | Verbete original | Significado no dicionário               |
| ---------------- | -------------------------- | -------------------------- | ---------------- | --------------------------------------- |
| `se_ligue`       | condição                   | `if`                       | Se ligue!        | Se oriente, se toque, preste atenção.   |
| `aonde`          | senão                      | `else`                     | Aonde            | De jeito nenhum.                        |
| `rame_rame`      | repetição com condição     | `while`                    | Rame-rame        | Coisa comum, rotineira, repetitiva.     |
| `arrodear`       | repetição com contador     | `for`                      | Arrodear         | Dar a volta num lugar.                  |
| `abrir_o_gas`    | sair da repetição          | `break`                    | Abrir o Gás      | Se mandar, ir embora.                   |
| `deu_reverterio` | pular para a próxima volta | `continue`                 | Deu revertério   | mudou o rumo da coisa.                  |
| `armengue`       | declaração de função       | `function`                 | Armengue         | Improviso, gambiarra.                   |
| `receba`         | retorno                    | `return`                   | Receba!          | Aprenda!, viu só?                       |
| `bahea`          | declaração de variável     | `let`                      | Bahêa            | Guardador de carro.                     |
| `por_vida`       | declaração de constante    | `const`                    | Por vida         | Direto, sempre, constantemente.         |
| `se_amostrar`    | escrever na tela           | `console.log`              | Se amostrar      | Querer aparecer, ficar em destaque.     |
| `quesito`        | ler resposta do usuário    | função auxiliar de leitura | Quesito          | Pergunta, questão de uma prova escolar. |
| `rebocado`       | verdadeiro                 | `true`                     | Rebocado         | Com certeza.                            |
| `culhuda`        | falso                      | `false`                    | Culhuda          | Mentira.                                |
| `vazio`          | nulo                       | `null`                     | Vazio            | Livre, disponível.                      |

`aonde se_ligue` (os dois primeiros lexemas seguidos) vira `else if`.

`rebocado`, `culhuda` e `vazio` também são os literais do subdialeto JSON (veja o [ADR 0001](adr/0001-subdialeto-json.md)).

## Exemplos de uso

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
