# Programas de exemplo

Programas em baianol# que, juntos, cobrem os recursos da linguagem. Os 3 programas `.bnl` são os programas de demonstração do relatório (veja [`docs/especificacao.md`](../docs/especificacao.md#programas-de-demonstração)).

Cada `exemplo.bnl` tem a saída esperada em `exemplo.saida.txt` e, quando usa `quesito`, a entrada fixa em `exemplo.entrada.txt`. O teste `test/exemplos.test.js` transpila e executa cada programa e compara a saída com a esperada.

| Arquivo             | O que mostra                                                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `fatorial.bnl`      | O exemplo de [`docs/lexemas.md`](../docs/lexemas.md): `quesito`, `armengue` com recursão, `se_ligue`/`aonde`, `arrodear` e `abrir_o_gas` |
| `adivinhacao.bnl`   | `rame_rame`, `deu_reverterio`, `aonde se_ligue`, `bahea`/`por_vida`, `rebocado`/`culhuda`/`vazio` e `quesito` com `Number`               |
| `feira.bnl`         | Listas e objetos dentro do programa, `armengue` com `receba`, `arrodear` com `deu_reverterio`                                            |
| `cardapio.bnl.json` | Arquivo do subdialeto JSON, que vira `cardapio.json`                                                                                     |

## Como rodar

```sh
node baianol.js exemplos/feira.bnl --rodar
node baianol.js exemplos/fatorial.bnl --rodar < exemplos/fatorial.entrada.txt
node baianol.js exemplos/cardapio.bnl.json
```

Os arquivos gerados (`.js` e `.json`) ficam ao lado dos originais e são ignorados pelo git.
