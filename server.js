const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, 'public');
const { calculateQuote } = require('./lib/pricing');

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' });
  res.end(type.includes('json') ? JSON.stringify(body) : body);
}
function serveStatic(req, res) {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const full = path.join(ROOT, safePath);
  if (!full.startsWith(ROOT)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(full, (error, data) => {
    if (error) return send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    const ext = path.extname(full);
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8' };
    send(res, 200, data, types[ext] || 'application/octet-stream');
  });
}
const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    return res.end();
  }
  if (req.method === 'POST' && req.url === '/api/quote') {
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try { send(res, 200, calculateQuote(JSON.parse(raw || '{}'))); }
      catch (error) { send(res, 400, { error: error.message }); }
    });
    return;
  }
  if (req.method === 'GET' && req.url === '/api/health') return send(res, 200, { status: 'ok', service: 'Hotel Voice Price Calculator' });
  if (req.method === 'GET') return serveStatic(req, res);
  send(res, 405, { error: 'Method not allowed' });
});
server.listen(PORT, '0.0.0.0', () => console.log(`Hotel Voice MVP listening on ${PORT}`));
