const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createStore } = require('./config/store');
const { createShop } = require('./controllers/ShopController');
const { handleShopRoute } = require('./routes/shopRoutes');

async function main() {
  const env = path.join(__dirname, '.env');
  try { process.loadEnvFile ? process.loadEnvFile(env) : await loadEnv(env); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const store = await createStore(process.env.MONGODB_URI);
  const shop = createShop(store);
  const root = path.join(__dirname, '../frontend');
  const files = { '/styles.css': ['Content/styles.css', 'text/css'], '/app.js': ['Scripts/app.js', 'text/javascript'], '/art.js': ['Scripts/art.js', 'text/javascript'] };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const json = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(body)); };
    try {
      if (url.pathname.startsWith('/api/')) {
        return await handleShopRoute(req, res, url, shop);
      }
      if (url.pathname === '/' || url.pathname === '/index.html') {
        const [layout, header, body] = await Promise.all([
          fs.readFile(path.join(root, 'Views/Shared/_Layout.html'), 'utf8'),
          fs.readFile(path.join(root, 'Views/Shared/_Header.html'), 'utf8'),
          fs.readFile(path.join(root, 'Views/Home/Index.html'), 'utf8')
        ]);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(layout.replace('{{header}}', () => header).replace('{{body}}', () => body));
      }
      const file = files[url.pathname];
      if (!file) return json(404, { error: 'Không tìm thấy.' });
      const content = await fs.readFile(path.join(root, file[0]));
      res.writeHead(200, { 'Content-Type': file[1] + '; charset=utf-8' });
      res.end(content);
    } catch (e) { json(e.status || (e instanceof SyntaxError ? 400 : 500), { error: e.status ? e.message : 'Không thể xử lý yêu cầu.' }); }
  });
  const port = Number(process.env.PORT || 3000);
  server.listen(port, () => console.log('FireCart: http://localhost:' + port + ' · ' + store.mode));
  process.on('SIGINT', () => server.close(async () => { await store.close(); process.exit(0); }));
}
async function loadEnv(file) {
  const content = await fs.readFile(file, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
