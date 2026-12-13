'use strict';

const http = require('http');
const os = require('os');

const APP_NAME = 'ocp-demo-2';
const PORT = parseInt(process.env.PORT, 10) || 8080;
// Data uruchomienia = moment startu procesu (a nie moment żądania).
const STARTED_AT = new Date();
const NO_DATA = 'brak danych';

// Format: YYYY-MM-DD HH:mm:ss (czas lokalny procesu; strefę ustawia zmienna TZ).
function formatDate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ` +
         `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function formatMB(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatDuration(totalSeconds) {
  const s = Math.floor(totalSeconds);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d > 0 ? `${d} d ` : ''}${h} h ${m} min ${s % 60} s`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Limit pamięci kontenera (cgroup). Brak limitu = 0 albo wartość większa niż pamięć węzła.
function containerMemoryLimit() {
  const limit = typeof os.constrainedMemory === 'function' ? os.constrainedMemory() : 0;
  return limit > 0 && limit < os.totalmem() ? formatMB(limit) : 'brak limitu';
}

// Wiersze tabeli: [nazwa, wartość, skąd dana / co pokazuje].
function collectRows() {
  const mem = process.memoryUsage();
  return [
    ['Aplikacja uruchomiona', formatDate(STARTED_AT), 'moment startu procesu'],
    ['Czas działania procesu', formatDuration(process.uptime()), 'process.uptime(): zeruje się przy restarcie poda'],
    ['Pamięć procesu (RSS)', formatMB(mem.rss), 'process.memoryUsage().rss: to, co zajmuje sama aplikacja'],
    ['Sterta Node.js (heapUsed)', formatMB(mem.heapUsed), 'process.memoryUsage().heapUsed'],
    ['Pamięć węzła (całkowita)', formatMB(os.totalmem()), 'os.totalmem(): pamięć całego węzła, a nie kontenera'],
    ['Pamięć węzła (wolna)', formatMB(os.freemem()), 'os.freemem(): wolna pamięć węzła'],
    ['Limit pamięci kontenera', containerMemoryLimit(), 'os.constrainedMemory(): limit z cgroup (limits.memory w Deploymencie)'],
    ['Rdzenie CPU węzła', os.cpus().length, 'os.cpus(): rdzenie węzła, a nie limit CPU kontenera'],
    ['Węzeł (spec.nodeName)', process.env.NODE_NAME || NO_DATA, 'Downward API: zmienna NODE_NAME'],
    ['IP węzła (status.hostIP)', process.env.HOST_IP || NO_DATA, 'Downward API: zmienna HOST_IP'],
    ['Pod', os.hostname(), 'os.hostname()'],
  ];
}

function render() {
  const rows = collectRows()
    .map(([name, value, source]) =>
      `    <tr><th>${escapeHtml(name)}</th><td>${escapeHtml(value)}</td><td><small>${escapeHtml(source)}</small></td></tr>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>${APP_NAME}</title>
  <style>
    body { font-family: sans-serif; text-align: center; margin-top: 8vh; }
    table { margin: 2em auto; border-collapse: collapse; text-align: left; }
    th, td { padding: 6px 14px; border-bottom: 1px solid #ddd; }
    th { font-weight: 600; }
    small { color: #666; }
  </style>
</head>
<body>
  <h1>Hello world</h1>
  <h3>${APP_NAME}</h3>
  <table>
${rows}
  </table>
</body>
</html>
`;
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(render());
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`${APP_NAME} nasłuchuje na porcie ${PORT}, start: ${formatDate(STARTED_AT)}`);
});

// Czytelne zamknięcie przy zatrzymaniu poda (SIGTERM z OpenShift).
process.on('SIGTERM', () => server.close(() => process.exit(0)));
