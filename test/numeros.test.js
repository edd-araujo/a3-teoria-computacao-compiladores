import { test } from "node:test";
import assert from "node:assert/strict";
import { assertErro, saida } from "./auxiliares.js";

test("números inteiros, decimais e com expoente", () => {
  assert.equal(
    saida("se_amostrar(0, 42, 3.14, 0.5, 1e3, 2.5E-4, 1e+2, 10E2);"),
    "0 42 3.14 0.5 1000 0.00025 100 1000\n",
  );
});

test("número com zero à esquerda é erro", () => {
  assertErro("se_amostrar(007);", "Vixe! Linha 1, coluna 13: número com zero à esquerda");
  assertErro("se_amostrar(1, 00.5);", "Vixe! Linha 1, coluna 16: número com zero à esquerda");
});

test("número com ponto sem dígito antes é erro", () => {
  assertErro("se_amostrar(.5);", "Vixe! Linha 1, coluna 13: número sem dígito antes do ponto");
});

test("número com ponto sem dígito depois é erro", () => {
  assertErro("se_amostrar(5.);", "Vixe! Linha 1, coluna 13: número sem dígito depois do ponto");
  assertErro("se_amostrar(5.e3);", "Vixe! Linha 1, coluna 13: número sem dígito depois do ponto");
});

test("número com expoente sem dígito é erro", () => {
  assertErro("se_amostrar(1e);", "Vixe! Linha 1, coluna 13: número sem dígito no expoente");
  assertErro("se_amostrar(2.5E-);", "Vixe! Linha 1, coluna 13: número sem dígito no expoente");
});
