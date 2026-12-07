import {
  applyMovement,
  createInitialStock,
  getStockSummary,
  searchStock,
} from "./stock.js";

export function initApp(doc, win) {
  const pages = [...doc.querySelectorAll(".page")];
  const navButtons = [...doc.querySelectorAll(".nav-btn")];
  const stock = createInitialStock();
  let mode = "in";
  let lastMessage = "";

  function showPage(name) {
    pages.forEach((page) => page.classList.toggle("active", page.id === "page-" + name));
    navButtons.forEach((button) => {
      const active = button.dataset.page === name;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });

    if (name === "stock" && lastMessage) {
      const banner = doc.getElementById("result-banner");
      banner.textContent = lastMessage;
      banner.hidden = false;
      lastMessage = "";
    }
    win.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setMode(nextMode) {
    mode = nextMode;
    const incoming = mode === "in";
    doc.getElementById("tab-in").setAttribute("aria-pressed", String(incoming));
    doc.getElementById("tab-out").setAttribute("aria-pressed", String(!incoming));
    doc.getElementById("expiry-wrap").hidden = !incoming;
    doc.querySelector('label[for="date"]').textContent = incoming
      ? "Data do recebimento"
      : "Data da distribuição";
    doc.getElementById("quantity-help").textContent = incoming
      ? "Informe a quantidade recebida."
      : "Informe a quantidade distribuída.";
    doc.getElementById("save-button").textContent = incoming
      ? "Salvar recebimento"
      : "Salvar distribuição";
    doc.getElementById("quantity").value = incoming ? "10" : "2";
    doc.getElementById("form-error").hidden = true;
    syncSelection();
  }

  function syncSelection() {
    const key = doc.getElementById("item").value;
    const item = stock[key];
    doc.getElementById("unit").value = item.unit;
    doc.getElementById("available").textContent = item.qty + " " + item.unit;
    doc.getElementById("stock-hint").hidden = mode === "in";
  }

  function renderStock() {
    doc.querySelectorAll("#stock-rows tr").forEach((row) => {
      const item = stock[row.dataset.name];
      if (item) row.querySelector(".balance").textContent = item.qty + " " + item.unit;
    });
    const summary = getStockSummary(stock);
    doc.getElementById("metric-items").textContent = summary.itemCount;
    doc.getElementById("metric-lots").textContent = summary.availableLots;
  }

  navButtons.forEach((button) =>
    button.addEventListener("click", () => showPage(button.dataset.page)),
  );
  doc.querySelectorAll("[data-goto]").forEach((button) =>
    button.addEventListener("click", () => {
      if (button.dataset.mode) setMode(button.dataset.mode);
      showPage(button.dataset.goto);
    }),
  );
  doc.getElementById("tab-in").addEventListener("click", () => setMode("in"));
  doc.getElementById("tab-out").addEventListener("click", () => setMode("out"));
  doc.getElementById("item").addEventListener("change", syncSelection);
  doc.getElementById("cancel-button").addEventListener("click", () => showPage("home"));
  doc.getElementById("logout").addEventListener("click", () => {
    win.alert("Demonstração encerrada.");
    showPage("home");
  });

  doc.getElementById("movement-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const error = doc.getElementById("form-error");
    error.hidden = true;

    const key = doc.getElementById("item").value;
    const item = stock[key];
    const label = doc.getElementById("item").selectedOptions[0].textContent;
    try {
      const movement = applyMovement(stock, {
        key,
        mode,
        quantity: doc.getElementById("quantity").value,
      });
      const action = mode === "in" ? "Recebimento" : "Distribuição";
      const status = mode === "in" ? "Saldo atualizado" : "Saldo atual";
      lastMessage =
        action + " de " + movement.quantity + " " + item.unit + " de " + label +
        (mode === "in" ? " registrado. " : " registrada. ") +
        status + ": " + movement.balance + " " + movement.unit + ".";
      renderStock();
      showPage("stock");
    } catch (movementError) {
      error.textContent = movementError.message;
      error.hidden = false;
    }
  });

  doc.getElementById("search").addEventListener("input", (event) => {
    const matches = new Set(searchStock(stock, event.target.value));
    doc.querySelectorAll("#stock-rows tr").forEach((row) => {
      row.hidden = !matches.has(row.dataset.name);
    });
  });

  renderStock();
  const initialScreen = new URLSearchParams(win.location.search).get("tela");
  if (initialScreen === "movimentacao") {
    setMode("in");
    showPage("movement");
  } else if (initialScreen === "estoque") {
    showPage("stock");
  } else {
    showPage("home");
  }

  return { showPage, setMode };
}

