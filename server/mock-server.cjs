const http = require('http');
const url = require('url');

let scenario = 'matin';

function createCarrefour(id, activeDirection = 'S', urgency = false) {
  const seconds = urgency ? (id === 1 ? 30 : 42) : 20;
  const feux = {
    N: { phase: activeDirection === 'N' ? 'VERT' : 'ROUGE', temps_restant: seconds },
    S: { phase: activeDirection === 'S' ? 'VERT' : 'ROUGE', temps_restant: seconds },
    E: { phase: activeDirection === 'E' ? 'VERT' : 'ROUGE', temps_restant: seconds },
    O: { phase: activeDirection === 'O' ? 'VERT' : 'ROUGE', temps_restant: seconds },
  };

  return {
    id,
    axe_actif: activeDirection === 'N' || activeDirection === 'S' ? 'NS' : 'EO',
    phase: 'VERT',
    temps_restant: seconds,
    urgence: urgency,
    urgence_direction: urgency ? activeDirection : null,
    mode_degrade: false,
    feux,
    voies: {
      N: { densite: 12, attente: 8, total: 12 },
      S: { densite: 8, attente: 6, total: 8 },
      E: { densite: 3, attente: 12, total: 3 },
      O: { densite: 2, attente: 10, total: 2 },
    },
  };
}

let carrefours = {
  1: createCarrefour(1, 'S', false),
  2: createCarrefour(2, 'E', false),
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

function getEtat() {
  return {
    timestamp: Date.now() / 1000,
    scenario,
    mode_degrade: false,
    carrefours,
    stats: {
      vehicules_total: 25,
      interventions_urgence: Object.values(carrefours).filter((carrefour) => carrefour.urgence).length,
      temps_attente_moyen: 9,
      cycles_completes: 4,
      efficacite_globale: 87,
    },
  };
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (req.method === 'GET' && pathname === '/api/etat') {
      sendJson(res, 200, getEtat());
      return;
    }

    if (req.method === 'GET' && pathname === '/api/dashboard') {
      const carrefourId = parsed.query.carrefour || '1';
      sendJson(res, 200, carrefours[carrefourId] || carrefours[1]);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/force_mode') {
      const body = await readJson(req);
      scenario = body.mode || scenario;
      sendJson(res, 200, { ok: true, scenario });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/urgence') {
      const body = await readJson(req);
      const carrefourId = Number(body.carrefour_id || 1);
      const direction = body.direction || 'S';

      scenario = 'urgence';
      carrefours = {
        1: createCarrefour(1, carrefourId === 1 ? direction : 'S', carrefourId === 1),
        2: createCarrefour(2, carrefourId === 2 ? direction : 'S', carrefourId === 2),
      };

      sendJson(res, 200, { ok: true, carrefour_id: carrefourId, direction });
      return;
    }

    if (pathname === '/health') {
      sendJson(res, 200, { ok: true });
      return;
    }

    sendJson(res, 404, { error: 'not found' });
  } catch (err) {
    sendJson(res, 400, { error: err.message });
  }
});

const PORT = 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock API server listening on http://localhost:${PORT}`);
});
