'use strict';

const http = require('http');
const os = require('os');

const PORT = parseInt(process.env.PORT, 10) || 8080;
// Data uruchomienia = moment startu procesu (a nie moment żądania).
const STARTED_AT = new Date();

// Format: YYYY-MM-DD HH:mm:ss (czas lokalny procesu; strefę ustawia zmienna TZ).
function formatDate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ` +
         `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function render() {
  const started = formatDate(STARTED_AT);
  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <title>ocp-demo-2</title>
  <style>
    body { font-family: sans-serif; text-align: center; margin-top: 15vh; }
    small { color: #666; }
  </style>
</head>
<body>
  <h1>Hello world</h1>
  <p>Aplikacja uruchomiona: <strong>${started}</strong></p>
  <small>pod: ${os.hostname()}</small>
</body>
</html>
`;
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(render());
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`ocp-demo-2 nasłuchuje na porcie ${PORT}, start: ${formatDate(STARTED_AT)}`);
});

// Czytelne zamknięcie przy zatrzymaniu poda (SIGTERM z OpenShift).
process.on('SIGTERM', () => server.close(() => process.exit(0)));
