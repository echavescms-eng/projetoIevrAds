import {
  addStockItem,
  applyMovement,
  createInitialStock,
  findStockKeyByName,
  getExpiryStatus,
  getStockSummary,
  searchStock,
} from "./stock.js";

export function initApp(doc, win) {
  const pages = [...doc.querySelectorAll(".page")];
  const navButtons = [...doc.querySelectorAll(".nav-btn")];
  const stock = createInitialStock();
  let mode = "in";
  let lastMessage = "";

  const itemInput = doc.getElementById("item");
  const unitInput = doc.getElementById("unit");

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
    const key = findStockKeyByName(stock, itemInput.value);
    const itemFeedback = doc.getElementById("item-feedback");
    const stockHint = doc.getElementById("stock-hint");

    if (!key) {
      itemFeedback.hidden = true;
      stockHint.hidden = mode !== "out";
      stockHint.textContent = "Esse produto ainda não está no estoque. Registre um recebimento primeiro.";
      return;
    }

    const item = stock[key];
    unitInput.value = item.unit;
    stockHint.hidden = mode !== "out";
    stockHint.textContent = "Saldo disponível: " + item.qty + " " + item.unit + ".";

    if (mode === "in") {
      itemFeedback.textContent =
        "Aviso: este produto já existe. O recebimento será associado a ele como um novo lote (" +
        item.unit + ").";
      itemFeedback.hidden = false;
    } else {
      itemFeedback.hidden = true;
    }
  }

  function createCell(row, value, className) {
    const cell = doc.createElement("td");
    if (className) cell.className = className;
    cell.textContent = value;
    row.append(cell);
    return cell;
  }

  function formatDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
    if (!match) return "—";
    return match[3] + "/" + match[2] + "/" + match[1];
  }

  function makeLotLines(container, item, showStatus) {
    const lots = item.lots?.length ? item.lots : [{ lotCode: item.lotCode, qty: item.qty, unit: item.unit, expiry: item.expiry }];
    lots.forEach((lot, index) => {
      if (index > 0) container.append(doc.createElement("br"));
      const line = doc.createElement("span");
      line.className = "lot-line";
      const status = lot.qty <= 0
        ? { type: "empty", label: "Esgotado" }
        : getExpiryStatus(lot.expiry);

      if (showStatus) {
        const badge = doc.createElement("span");
        badge.className = "status " + status.type;
        badge.textContent = (lot.lotCode ? lot.lotCode + ": " : "") + status.label;
        line.append(badge);
      } else {
        line.textContent = (lot.lotCode ? lot.lotCode + " · " : "") + formatDate(lot.expiry);
      }
      container.append(line);
    });
  }

  function renderExpiryNotice(summary) {
    const expiryCount = summary.expired.length + summary.dueToday.length + summary.dueSoon.length;
    const metricValue = doc.getElementById("metric-expiry");
    const metricNote = doc.getElementById("metric-expiry-note");
    const notice = doc.getElementById("expiry-notice");
    const noticeMessage = doc.getElementById("expiry-notice-message");

    metricValue.textContent = String(expiryCount);
    metricNote.textContent = expiryCount === 1
      ? "lote vencido ou perto do vencimento"
      : "lotes vencidos ou perto do vencimento";
    notice.hidden = expiryCount === 0;

    const parts = [];
    const describe = (lots, label) => {
      if (!lots.length) return;
      const names = lots.map(({ name, lotCode }) => name + (lotCode ? " (" + lotCode + ")" : ""));
      parts.push(lots.length + " " + label + ": " + names.join(", "));
    };
    describe(summary.expired, summary.expired.length === 1 ? "lote vencido" : "lotes vencidos");
    describe(summary.dueToday, summary.dueToday.length === 1 ? "lote vence hoje" : "lotes vencem hoje");
    describe(summary.dueSoon, summary.dueSoon.length === 1 ? "lote vence em breve" : "lotes vencem em breve");
    noticeMessage.textContent = parts.join(". ") + ". Confira a validade antes de distribuir os produtos.";
  }

  function renderStock() {
    const rows = doc.getElementById("stock-rows");
    const suggestions = doc.getElementById("product-suggestions");
    rows.replaceChildren();
    suggestions.replaceChildren();

    Object.entries(stock).forEach(([key, item]) => {
      const row = doc.createElement("tr");
      row.dataset.name = key;

      const nameCell = doc.createElement("td");
      const name = doc.createElement("span");
      name.className = "item-name";
      name.textContent = item.name;
      const lotCodes = doc.createElement("span");
      lotCodes.className = "small-muted";
      lotCodes.textContent = (item.lots ?? []).map((lot) => lot.lotCode).join(", ") || "Sem lotes";
      nameCell.append(name, doc.createElement("br"), lotCodes);
      row.append(nameCell);

      createCell(row, item.qty + " " + item.unit, "balance");

      const expiryCell = doc.createElement("td");
      expiryCell.className = "lot-list";
      makeLotLines(expiryCell, item, false);
      row.append(expiryCell);

      const statusCell = doc.createElement("td");
      statusCell.className = "lot-list";
      makeLotLines(statusCell, item, true);
      row.append(statusCell);
      rows.append(row);

      const option = doc.createElement("option");
      option.value = item.name;
      suggestions.append(option);
    });

    const matches = new Set(searchStock(stock, doc.getElementById("search").value));
    rows.querySelectorAll("tr").forEach((row) => {
      row.hidden = !matches.has(row.dataset.name);
    });

    const summary = getStockSummary(stock);
    doc.getElementById("metric-items").textContent = String(summary.itemCount);
    doc.getElementById("metric-lots").textContent = String(summary.availableLots);
    renderExpiryNotice(summary);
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
  itemInput.addEventListener("input", syncSelection);
  doc.getElementById("unit").addEventListener("change", syncSelection);
  doc.getElementById("cancel-button").addEventListener("click", () => showPage("home"));
  doc.getElementById("logout").addEventListener("click", () => {
    win.alert("Demonstração encerrada.");
    showPage("home");
  });

  doc.getElementById("movement-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const error = doc.getElementById("form-error");
    error.hidden = true;

    const name = itemInput.value.trim();
    const existingKey = findStockKeyByName(stock, name);
    let key = existingKey;

    try {
      const amount = Number(doc.getElementById("quantity").value);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new RangeError("Informe uma quantidade maior que zero.");
      }
      if (!name) {
        throw new RangeError("Informe o nome do produto.");
      }
      if (mode === "in" && !key) {
        key = addStockItem(stock, { name, unit: unitInput.value });
      }
      if (mode === "out" && !key) {
        throw new RangeError("Produto não encontrado. Registre um recebimento primeiro.");
      }

      const item = stock[key];
      if (mode === "in") unitInput.value = item.unit;
      const movement = applyMovement(stock, {
        key,
        mode,
        quantity: doc.getElementById("quantity").value,
        expiry: mode === "in" ? doc.getElementById("expiry").value : "",
      });
      const action = mode === "in" ? "Recebimento" : "Distribuição";
      const status = mode === "in" ? "Saldo atualizado" : "Saldo atual";
      const duplicateNote = mode === "in" && existingKey
        ? " O produto já existia; o recebimento foi associado ao lote " + movement.lotCode + "."
        : "";
      lastMessage =
        action + " de " + movement.quantity + " " + movement.unit + " de " + item.name +
        (mode === "in" ? " registrado. " : " registrada. ") +
        status + ": " + movement.balance + " " + movement.unit + "." + duplicateNote;
      doc.getElementById("expiry").value = "";
      renderStock();
      syncSelection();
      showPage("stock");
    } catch (movementError) {
      error.textContent = movementError.message;
      error.hidden = false;
    }
  });

  doc.getElementById("search").addEventListener("input", renderStock);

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


