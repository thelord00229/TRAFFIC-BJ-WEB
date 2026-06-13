const http = require('http');
const url = require('url');

const sampleData = {
  1: {
    axe_actif: 'NS',
    phase: 'VERT',
    mode: 'matin',
    densite: { N: 12, S: 8, E: 3, O: 2 },
    alerte_police: { N: false, S: false, E: false, O: false }
  },
  2: {
    axe_actif: 'EO',
    phase: 'ROUGE',
    mode: 'matin',
    densite: { N: 5, S: 4, E: 10, O: 9 },
    alerte_police: { N: false, S: false, E: false, O: false }
  }
};

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (pathname === '/api/dashboard') {
    const carrefour = parsed.query.carrefour || '1';
    const data = sampleData[carrefour] || sampleData[1];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
    return;
  }

  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});

const PORT = 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock API server listening on http://localhost:${PORT}`);
});
