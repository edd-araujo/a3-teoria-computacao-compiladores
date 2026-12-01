import { test } from "node:test";
import { assertErro, assertErroJSON } from "./auxiliares.js";

const FORA_DO_ASCII = "fora do ASCII só pode aparecer dentro de strings e comentários";

test("espaço não separável (U+00A0) aparece pelo código, sem aspas", () => {
  assertErro(
    "se_amostrar(1);\u{A0}",
    `Vixe! Linha 1, coluna 16: caractere U+00A0 ${FORA_DO_ASCII}`,
  );
});

test("caracteres de formatação e de controle fora do ASCII aparecem pelo código", () => {
  assertErro(
    "se_amostrar(1);\u{200B}",
    `Vixe! Linha 1, coluna 16: caractere U+200B ${FORA_DO_ASCII}`,
  );
  assertErro(
    "se_amostrar(1);\u{85}",
    `Vixe! Linha 1, coluna 16: caractere U+0085 ${FORA_DO_ASCII}`,
  );
});

test("caractere fora do plano básico aparece com mais de 4 dígitos", () => {
  assertErro(
    "se_amostrar(1);\u{E0001}",
    `Vixe! Linha 1, coluna 16: caractere U+E0001 ${FORA_DO_ASCII}`,
  );
});

test("caractere invisível dentro de um nome aparece pelo código", () => {
  assertErro(
    "bahea no\u{200B}me = 1;",
    `Vixe! Linha 1, coluna 9: caractere U+200B ${FORA_DO_ASCII}`,
  );
});

test("caractere visível fora do ASCII continua entre aspas", () => {
  assertErro("bahea ação = 1;", `Vixe! Linha 1, coluna 8: caractere "ç" ${FORA_DO_ASCII}`);
});

test("caractere de controle do ASCII aparece pelo código", () => {
  const descricao = "não pertence à linguagem";
  assertErro("se_amostrar(1);\u{7F}", `Vixe! Linha 1, coluna 16: caractere U+007F ${descricao}`);
  assertErro("se_amostrar(1);\u{7}", `Vixe! Linha 1, coluna 16: caractere U+0007 ${descricao}`);
  assertErro("se_amostrar(1);\u{0}", `Vixe! Linha 1, coluna 16: caractere U+0000 ${descricao}`);
});

test("TAB e quebras de linha continuam sendo espaço em branco", () => {
  assertErro(
    "se_amostrar(1);\t\r\n\r\n@",
    'Vixe! Linha 3, coluna 1: caractere "@" não pertence à linguagem',
  );
});

test("em arquivo .bnl.json, caractere invisível fora de strings também aparece pelo código", () => {
  assertErroJSON("[1,\u{A0}2]", `Vixe! Linha 1, coluna 4: caractere U+00A0 ${FORA_DO_ASCII}`);
  assertErroJSON("[1]\u{7F}", "Vixe! Linha 1, coluna 4: caractere U+007F não pertence à linguagem");
});
