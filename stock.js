const INITIAL_ITEMS = {
  arroz: { name: "Arroz", qty: 8, unit: "kg" },
  feijao: { name: "Feijão", qty: 12, unit: "kg" },
  sanduiche: { name: "Sanduíches", qty: 20, unit: "unidades" },
  brinquedos: { name: "Brinquedos", qty: 6, unit: "unidades" },
};

export function createInitialStock() {
  return Object.fromEntries(
    Object.entries(INITIAL_ITEMS).map(([key, item]) => [key, { ...item }]),
  );
}

export function applyMovement(stock, { key, mode, quantity }) {
  const item = stock[key];
  if (!item) {
    throw new RangeError("Item não encontrado.");
  }

  const amount = Number(quantity);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("Informe uma quantidade maior que zero.");
  }

  if (mode !== "in" && mode !== "out") {
    throw new TypeError("Tipo de movimentação inválido.");
  }

  if (mode === "out" && amount > item.qty) {
    throw new RangeError(
      "Quantidade maior que o saldo disponível (" + item.qty + " " + item.unit + "). Reduza a quantidade.",
    );
  }

  const delta = mode === "in" ? amount : -amount;
  item.qty = Number((item.qty + delta).toFixed(1));

  return { key, mode, quantity: amount, balance: item.qty, unit: item.unit };
}

export function getStockSummary(stock) {
  const items = Object.values(stock);
  return {
    itemCount: items.length,
    availableLots: items.filter((item) => item.qty > 0).length,
  };
}

export function normalizeSearch(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function searchStock(stock, query) {
  const searchTerm = normalizeSearch(query);
  return Object.entries(stock)
    .filter(([key, item]) =>
      (key + " " + item.name).split(" ").some((value) => normalizeSearch(value).includes(searchTerm)),
    )
    .map(([key]) => key);
}

