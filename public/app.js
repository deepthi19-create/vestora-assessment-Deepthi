const form = document.querySelector('#lookup');
const message = document.querySelector('#message');
const result = document.querySelector('#result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const orderId = document.querySelector('#orderId').value.trim();
  message.textContent = 'Loading...';
  result.innerHTML = '';

  try {
    const response = await fetch(`/api/bill?order_id=${encodeURIComponent(orderId)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Something went wrong.');

    message.textContent = data.unpricedCount
      ? `${data.unpricedCount} row(s) were excluded because no applicable price was found.`
      : 'Bill found.';
    const rows = data.lines.map(line => `
      <tr>
        <td>${escapeHtml(line.item)}</td>
        <td>${line.qty}</td>
        <td>₹${line.unitPrice.toFixed(2)}</td>
        <td>${line.effectiveFrom}</td>
        <td>₹${line.amount.toFixed(2)}</td>
      </tr>`).join('');

    result.innerHTML = `
      <h2>Order ${escapeHtml(data.orderId)}</h2>
      ${data.lines.length ? `<table>
        <thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Price effective from</th><th>Amount</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>` : '<p>No billable lines for this order.</p>'}
      <p class="total">Total: ₹${data.total.toFixed(2)}</p>`;
  } catch (error) {
    message.textContent = error.message;
  }
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}
