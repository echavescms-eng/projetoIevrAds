const INITIAL_ITEMS = {
  arroz: {
    name: "Arroz",
    qty: 8,
    unit: "kg",
    lots: [{ lotCode: "L-001", qty: 8, unit: "kg", expiry: "2026-11-24" }],
  },
  feijao: {
    name: "Feijão",
    qty: 12,
    unit: "kg",
    lots: [{ lotCode: "L-002", qty: 12, unit: "kg", expiry: "2027-03-18" }],
  },
  sanduiche: {
    name: "Sanduíches",
    qty: 20,
    unit: "unidades",
    lots: [{ lotCode: "L-003", qty: 20, unit: "unidades", expiry: "" }],
  },
  brinquedos: {
    name: "Brinquedos",
    qty: 6,
    unit: "unidades",
    lots: [{ lotCode: "L-004", qty: 6, unit: "unidades", expiry: "" }],
  },
};

export function createInitialStock() {
  return Object.fromEntries(
    Object.entries(INITIAL_ITEMS).map(([key, item]) => [
      key,
      { ...item, lots: item.lots.map((lot) => ({ ...lot })) },
    ]),
  );
}

export function normalizeSearch(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function findStockKeyByName(stock, name) {
  const normalizedName = normalizeSearch(name);
  if (!normalizedName) return null;

  return Object.entries(stock).find(([, item]) => normalizeSearch(item.name) === normalizedName)?.[0] ?? null;
}

export function addStockItem(stock, { name, unit }) {
  const cleanName = String(name ?? "").trim();
  if (!cleanName) {
    throw new RangeError("Informe o nome do produto.");
  }

  if (findStockKeyByName(stock, cleanName)) {
    throw new RangeError("Este produto já está cadastrado no estoque.");
  }

  const baseKey = normalizeSearch(cleanName).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "produto";
  let key = baseKey;
  let suffix = 2;
  while (stock[key]) {
    key = baseKey + "-" + suffix;
    suffix += 1;
  }

  stock[key] = {
    name: cleanName,
    qty: 0,
    unit: String(unit ?? "unidades").trim() || "unidades",
    lots: [],
  };
  return key;
}

function nextLotCode(stock) {
  const largestNumber = Object.values(stock)
    .flatMap((item) => item.lots ?? [])
    .reduce((largest, lot) => {
      const match = /^L-(\d+)$/.exec(lot.lotCode ?? "");
      return match ? Math.max(largest, Number(match[1])) : largest;
    }, 0);
  return "L-" + String(largestNumber + 1).padStart(3, "0");
}

export function applyMovement(stock, { key, mode, quantity, expiry = "" }) {
  const item = stock[key];
  if (!item) {
    throw new RangeError("Produto não encontrado. Registre um recebimento antes de distribuí-lo.");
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

  let lotCode;
  if (mode === "in") {
    item.lots ??= [];
    lotCode = nextLotCode(stock);
    item.lots.push({
      lotCode,
      qty: amount,
      unit: item.unit,
      expiry,
    });
    item.qty = Number((item.qty + amount).toFixed(1));
  } else {
    let remaining = amount;
    const lotsByExpiry = [...(item.lots ?? [])].sort((left, right) => {
      const leftDay = dateOrdinal(left.expiry) ?? Number.MAX_SAFE_INTEGER;
      const rightDay = dateOrdinal(right.expiry) ?? Number.MAX_SAFE_INTEGER;
      return leftDay - rightDay;
    });

    for (const lot of lotsByExpiry) {
      if (remaining <= 0) break;
      const taken = Math.min(lot.qty, remaining);
      lot.qty = Number((lot.qty - taken).toFixed(1));
      remaining = Number((remaining - taken).toFixed(1));
    }

    item.qty = Number((item.qty - amount).toFixed(1));
  }

  return { key, mode, quantity: amount, balance: item.qty, unit: item.unit, lotCode };
}

function dateOrdinal(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""));
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return Math.floor(date.getTime() / 86400000);
}

export function getExpiryStatus(expiry, today = new Date()) {
  if (!expiry) return { type: "none", label: "Sem validade informada" };

  const expiryDay = dateOrdinal(expiry);
  if (expiryDay === null) return { type: "unknown", label: "Verificar validade" };

  const todayDay = Math.floor(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000,
  );
  const daysRemaining = expiryDay - todayDay;

  if (daysRemaining < 0) {
    return { type: "expired", label: "Vencido", daysRemaining };
  }
  if (daysRemaining === 0) {
    return { type: "today", label: "Vence hoje", daysRemaining };
  }
  if (daysRemaining <= 30) {
    return { type: "soon", label: "Vence em breve", daysRemaining };
  }
  return { type: "ok", label: "Disponível", daysRemaining };
}

export function getStockSummary(stock, today = new Date()) {
  const items = Object.values(stock);
  const lots = items.flatMap((item) =>
    (item.lots ?? [{ qty: item.qty, expiry: item.expiry, lotCode: item.lotCode }])
      .filter((lot) => lot.qty > 0)
      .map((lot) => ({ name: item.name, lotCode: lot.lotCode, status: getExpiryStatus(lot.expiry, today) })),
  );

  return {
    itemCount: items.length,
    availableLots: lots.length,
    expired: lots.filter(({ status }) => status.type === "expired"),
    dueToday: lots.filter(({ status }) => status.type === "today"),
    dueSoon: lots.filter(({ status }) => status.type === "soon"),
  };
}

export function searchStock(stock, query) {
  const searchTerm = normalizeSearch(query);
  return Object.entries(stock)
    .filter(([key, item]) => normalizeSearch(key + " " + item.name).includes(searchTerm))
    .map(([key]) => key);
}


