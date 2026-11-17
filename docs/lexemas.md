# Lexemas do baianol#

Os lexemas do dialeto da equipe, cada um com o papel que tem na linguagem e o verbete do Dicionário Baianês de onde veio. Os verbetes estão copiados em [`docs/pesquisa/dicionario-baianes.md`](pesquisa/dicionario-baianes.md) (fonte: https://acarajeedeliciasdabahia.com.br/dicionario-baianes/, acesso em 2026-11-07).

## Regras de escrita

- Cada lexema tem uma única **grafia oficial**: o título do verbete em minúsculas, com os acentos e sem `!` ou `?`.
- O analisador léxico só aceita a grafia oficial exata. `Se ligue`, `se ligue!` e `se  ligue` (dois espaços) não são lexemas.
- Lexemas com mais de uma palavra (expressões-chave) são reconhecidos inteiros. Quando duas leituras são possíveis, vale a expressão mais longa.
- As palavras-chave do JavaScript (`if`, `function`, `let` etc.) não são aceitas no código-fonte.

## Tabela

| Lexema           | Papel                      | JavaScript gerado          | Verbete original            | Significado no dicionário               |
| ---------------- | -------------------------- | -------------------------- | --------------------------- | --------------------------------------- |
| `se ligue`       | condição                   | `if`                       | Se ligue!                   | Se oriente, se toque, preste atenção.   |
| `aonde`          | senão                      | `else`                     | Aonde                       | De jeito nenhum.                        |
| `aonde se ligue` | senão, se                  | `else if`                  | (combinação dos dois acima) |                                         |
| `rame-rame`      | repetição com condição     | `while`                    | Rame-rame                   | Coisa comum, rotineira, repetitiva.     |
| `arrodear`       | repetição com contador     | `for`                      | Arrodear                    | Dar a volta num lugar.                  |
| `abrir o gás`    | sair da repetição          | `break`                    | Abrir o Gás                 | Se mandar, ir embora.                   |
| `deu revertério` | pular para a próxima volta | `continue`                 | Deu revertério              | mudou o rumo da coisa.                  |
| `armengue`       | declaração de função       | `function`                 | Armengue                    | Improviso, gambiarra.                   |
| `receba`         | retorno                    | `return`                   | Receba!                     | Aprenda!, viu só?                       |
| `bahêa`          | declaração de variável     | `let`                      | Bahêa                       | Guardador de carro.                     |
| `por vida`       | declaração de constante    | `const`                    | Por vida                    | Direto, sempre, constantemente.         |
| `se amostrar`    | escrever na tela           | `console.log`              | Se amostrar                 | Querer aparecer, ficar em destaque.     |
| `quesito`        | ler resposta do usuário    | função auxiliar de leitura | Quesito                     | Pergunta, questão de uma prova escolar. |
| `rebocado`       | verdadeiro                 | `true`                     | Rebocado                    | Com certeza.                            |
| `culhuda`        | falso                      | `false`                    | Culhuda                     | Mentira.                                |
| `vazio`          | nulo                       | `null`                     | Vazio                       | Livre, disponível.                      |

`rebocado`, `culhuda` e `vazio` também são os literais do subdialeto JSON (veja o [ADR 0001](adr/0001-subdialeto-json.md)).

## Exemplos de uso

```
por vida nome = quesito("Qual seu nome?");
se amostrar("Colé,", nome);

armengue fatorial(n) {
  se ligue (n <= 1) {
    receba 1;
  } aonde {
    receba n * fatorial(n - 1);
  }
}

arrodear (bahêa i = 0; i < 5; i++) {
  se ligue (i == 3) { abrir o gás; }
  se amostrar(i, fatorial(i));
}
```
