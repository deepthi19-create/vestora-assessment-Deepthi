const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { getBill } = require('./src/billing');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/api/bill') {
    const orderId = (url.searchParams.get('order_id') || '').trim();
    if (!orderId) return send(res, 400, 'application/json', JSON.stringify({ error: 'Enter an order number.' }));

    try {
      const bill = getBill(orderId,
        fs.readFileSync(path.join(ROOT, 'data/orders.csv'), 'utf8'),
        fs.readFileSync(path.join(ROOT, 'data/prices.csv'), 'utf8'));
      if (!bill) return send(res, 404, 'application/json', JSON.stringify({ error: `Order ${orderId} was not found.` }));
      return send(res, 200, 'application/json', JSON.stringify(bill));
    } catch (err) {
      return send(res, 500, 'application/json', JSON.stringify({ error: 'Could not read the order data.' }));
    }
  }

  const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const fullPath = path.join(ROOT, 'public', file);
  if (!fullPath.startsWith(path.join(ROOT, 'public'))) {
    return send(res, 403, 'text/plain', 'Forbidden');
  }
  fs.readFile(fullPath, (err, data) => {
    if (err) return send(res, 404, 'text/plain', 'Not found');
    const type = fullPath.endsWith('.html') ? 'text/html' :
      fullPath.endsWith('.js') ? 'text/javascript' : 'text/css';
    send(res, 200, type, data);
  });
});

server.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
