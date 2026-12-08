import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";
import { initApp } from "../app.js";

const html = await readFile(
  new URL("../prototipo-controle-doacoes.html", import.meta.url),
  "utf8",
);

function mountApp(path = "/") {
  const dom = new JSDOM(html, { url: "http://localhost" + path });
  dom.window.scrollTo = () => {};
  dom.window.alert = (message) => {
    dom.window.lastAlert = message;
  };
  initApp(dom.window.document, dom.window);
  return dom;
}

function submitMovement(dom) {
  dom.window.document
    .getElementById("movement-form")
    .dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
}

test("registra recebimento e distribuição pela interface", () => {
  const dom = mountApp();
  const { document } = dom.window;
  assert.equal(document.querySelector("#page-home").classList.contains("active"), true);
  assert.equal(document.getElementById("metric-items").textContent, "4");

  document.querySelector('[data-goto="movement"][data-mode="in"]').click();
  document.getElementById("item").value = "arroz";
  document.getElementById("quantity").value = "2.5";
  submitMovement(dom);

  assert.equal(document.querySelector('#stock-rows tr[data-name="arroz"] .balance').textContent, "10.5 kg");
  assert.equal(document.getElementById("result-banner").hidden, false);
  assert.match(document.getElementById("result-banner").textContent, /Recebimento de 2.5 kg/);
  assert.equal(document.querySelector("#page-stock").classList.contains("active"), true);

  document.querySelector('[data-goto="movement"][data-mode="out"]').click();
  document.getElementById("quantity").value = "99";
  submitMovement(dom);
  assert.equal(document.getElementById("form-error").hidden, false);
  assert.match(document.getElementById("form-error").textContent, /saldo disponível/i);
  assert.equal(document.querySelector('#stock-rows tr[data-name="arroz"] .balance').textContent, "10.5 kg");

  document.getElementById("quantity").value = "3";
  submitMovement(dom);
  assert.equal(document.querySelector('#stock-rows tr[data-name="arroz"] .balance').textContent, "7.5 kg");
  assert.match(document.getElementById("result-banner").textContent, /Distribuição de 3 kg/);
  dom.window.close();
});

test("busca por nome acentuado filtra a tabela", () => {
  const dom = mountApp("/?tela=estoque");
  const { document } = dom.window;
  const search = document.getElementById("search");
  search.value = "feijão";
  search.dispatchEvent(new dom.window.Event("input", { bubbles: true }));

  assert.equal(document.querySelector('#stock-rows tr[data-name="feijao"]').hidden, false);
  assert.equal(document.querySelector('#stock-rows tr[data-name="arroz"]').hidden, true);
  dom.window.close();
});

test("link direto abre movimentação e cancelar retorna ao início", () => {
  const dom = mountApp("/?tela=movimentacao");
  const { document } = dom.window;
  assert.equal(document.querySelector("#page-movement").classList.contains("active"), true);
  assert.equal(document.getElementById("tab-in").getAttribute("aria-pressed"), "true");

  document.getElementById("tab-out").click();
  assert.equal(document.getElementById("expiry-wrap").hidden, true);
  assert.equal(document.getElementById("quantity-help").textContent, "Informe a quantidade distribuída.");
  document.getElementById("tab-in").click();
  assert.equal(document.getElementById("expiry-wrap").hidden, false);
  assert.equal(document.getElementById("quantity-help").textContent, "Informe a quantidade recebida.");
  document.getElementById("cancel-button").click();
  assert.equal(document.querySelector("#page-home").classList.contains("active"), true);
  document.querySelector('[data-page="stock"]').click();
  document.getElementById("logout").click();
  assert.equal(dom.window.lastAlert, "Demonstração encerrada.");
  assert.equal(document.querySelector("#page-home").classList.contains("active"), true);
  dom.window.close();
});

test("ponto de entrada inicia a aplicação no navegador", async () => {
  const dom = new JSDOM(html, { url: "http://localhost/" });
  dom.window.scrollTo = () => {};
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  globalThis.document = dom.window.document;
  globalThis.window = dom.window;

  try {
    await import("../main.js?test=bootstrap");
    assert.equal(dom.window.document.querySelector("#page-home").classList.contains("active"), true);
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    dom.window.close();
  }
});

