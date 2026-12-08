import assert from "node:assert/strict";
import test from "node:test";
import {
  applyMovement,
  createInitialStock,
  getStockSummary,
  searchStock,
} from "../stock.js";

test("cria estoque inicial independente com quatro itens", () => {
  const stock = createInitialStock();
  const summary = getStockSummary(stock);
  assert.equal(summary.itemCount, 4);
  assert.equal(summary.availableLots, 4);
  assert.ok(Array.isArray(summary.expired));
  assert.ok(Array.isArray(summary.dueToday));
  assert.ok(Array.isArray(summary.dueSoon));

  stock.arroz.qty = 0;
  assert.equal(createInitialStock().arroz.qty, 8);
});

test("registra recebimento decimal e atualiza o saldo", () => {
  const stock = createInitialStock();
  const movement = applyMovement(stock, {
    key: "arroz",
    mode: "in",
    quantity: "2.5",
  });

  assert.equal(movement.balance, 10.5);
  assert.equal(stock.arroz.qty, 10.5);
});

test("registra distribuição e atualiza lotes disponíveis", () => {
  const stock = createInitialStock();
  const movement = applyMovement(stock, {
    key: "arroz",
    mode: "out",
    quantity: 8,
  });

  assert.equal(movement.balance, 0);
  assert.equal(getStockSummary(stock).availableLots, 3);
});

test("rejeita quantidades inválidas sem alterar o saldo", () => {
  for (const quantity of [0, -1, "texto", Number.NaN, Number.POSITIVE_INFINITY]) {
    const stock = createInitialStock();
    assert.throws(
      () => applyMovement(stock, { key: "arroz", mode: "in", quantity }),
      /quantidade maior que zero/i,
    );
    assert.equal(stock.arroz.qty, 8);
  }
});

test("rejeita item inexistente, tipo inválido e distribuição acima do saldo", () => {
  const stock = createInitialStock();
  assert.throws(
    () => applyMovement(stock, { key: "suco", mode: "in", quantity: 1 }),
    /produto não encontrado/i,
  );
  assert.throws(
    () => applyMovement(stock, { key: "arroz", mode: "invalid", quantity: 1 }),
    /tipo de movimentação inválido/i,
  );
  assert.throws(
    () => applyMovement(stock, { key: "arroz", mode: "out", quantity: 8.1 }),
    /saldo disponível/i,
  );
  assert.equal(stock.arroz.qty, 8);
});

test("busca itens sem diferenciar acentos ou caixa", () => {
  const stock = createInitialStock();
  assert.deepEqual(searchStock(stock, "FEIJÃO"), ["feijao"]);
  assert.deepEqual(searchStock(stock, "brinquedos"), ["brinquedos"]);
  assert.equal(searchStock(stock, "").length, 4);
  assert.equal(searchStock(stock, null).length, 4);
});

