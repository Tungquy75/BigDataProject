async function handleShopRoute(req, res, url, shop) {
  const json = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  };
  if (req.method === 'GET' && url.pathname === '/api/shop') {
    return json(200, await shop.snapshot(url.searchParams.get('role') || 'customer'));
  }
  if (req.method !== 'POST') return json(404, { error: 'Không tìm thấy.' });
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 100000) throw Object.assign(new Error('Dữ liệu quá lớn.'), { status: 413 });
  }
  const body = JSON.parse(raw || '{}');
  if (url.pathname === '/api/orders') return json(201, await shop.order(body));
  if (url.pathname === '/api/order-status') return json(200, await shop.status(body.id, body.status));
  if (url.pathname === '/api/products') return json(200, await shop.product(body));
  return json(404, { error: 'Không tìm thấy.' });
}
module.exports = { handleShopRoute };
