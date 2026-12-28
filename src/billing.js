function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else {
      if (ch === '"') quoted = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (ch !== '\r') field += ch;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  const [headers, ...data] = rows;
  return data.filter(r => r.some(v => v !== '')).map(r =>
    Object.fromEntries(headers.map((h, i) => [h.trim(), (r[i] || '').trim()]))
  );
}

function getBill(orderId, ordersCsv, pricesCsv) {
  const orders = parseCsv(ordersCsv).filter(r => r.order_id === orderId);
  if (!orders.length) return null;

  const prices = parseCsv(pricesCsv).map(p => ({
    ...p, price: Number(p.price)
  }));

  const lines = [];
  let unpricedCount = 0;
  for (const order of orders) {
    if (order.status.toUpperCase() === 'VOID') continue;

    const eligible = prices
      .filter(p => p.item === order.item && p.effective_from <= order.date)
      .sort((a, b) => b.effective_from.localeCompare(a.effective_from));

    if (!eligible.length) {
      unpricedCount++;
      continue;
    }

    const chosen = eligible[0];
    const qty = Number(order.qty);
    lines.push({
      item: order.item,
      qty,
      unitPrice: chosen.price,
      effectiveFrom: chosen.effective_from,
      amount: qty * chosen.price
    });
  }

  return {
    orderId,
    lines,
    unpricedCount,
    total: lines.reduce((sum, line) => sum + line.amount, 0)
  };
}

module.exports = { parseCsv, getBill };
