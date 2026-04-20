// app2/index.js
const http = require('http');
const os   = require('os');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    app:      'App 2 🔵',
    message:  'Hello from Backend App 2!',
    hostname: os.hostname(),
    port:     3002,
    url:      req.url,
    time:     new Date().toISOString()
  }, null, 2));
});

server.listen(3002, () => {
  console.log('App 2 running on http://localhost:3002');
});