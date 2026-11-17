# Lexemas em snake_case e sem acentos

Os títulos do Dicionário Baianês têm espaços, hífens e acentos ("Abrir o Gás", "Rame-rame", "Bahêa"). Decidimos que a grafia oficial de cada lexema é o título do verbete em minúsculas, sem acentos, sem `!` ou `?` e com espaços e hífens trocados por `_` (ex.: `se_ligue`, `abrir_o_gas`, `rame_rame`, `bahea`). Assim, todo lexema tem o formato de um nome, e o analisador léxico só precisa ler uma palavra e consultar a tabela de lexemas: some a regra de "exatamente um espaço" entre as palavras, `rame_rame` deixa de se confundir com a subtração `rame - rame`, e os acentos só aparecem dentro de strings e comentários.

## Opções consideradas

- **Título com espaços e acentos** (`se ligue`, `abrir o gás`): mais fiel ao dicionário e foi a primeira escolha, mas exige reconhecer expressões com espaço, cria conflitos como `rame-rame` × `rame - rame` e falha com acentos digitados de formas diferentes.
- **camelCase** (`seLigue`, `abrirOGas`): também vira uma palavra só, mas fica difícil de ler onde cada palavra do verbete começa (`abrirOGas`).

## Consequências

- Escrever o lexema na forma do dicionário, com acentos ou espaços (`bahêa`, `abrir o gás`), ou com outra caixa (`Bahea`) é erro, com uma mensagem que mostra a grafia oficial. `rame-rame` com hífen continua sendo a subtração `rame - rame`.
- `aonde se_ligue` (o "senão, se") são dois lexemas seguidos, não um lexema novo.
- A tabela de `docs/lexemas.md` continua mostrando o verbete original de cada lexema, para provar que todos vêm do dicionário.
- A ementa pede lexemas "extraídos do Dicionário" e não fala de grafia. Se o professor entender que a grafia tem que ser a do verbete, esta é a decisão a reabrir.
