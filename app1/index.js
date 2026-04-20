// app1/index.js
const http = require('http');
const os   = require('os');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    app:      'App 1 🟢',
    message:  'Hello from Backend App 1!',
    hostname: os.hostname(),
    port:     3001,
    url:      req.url,
    time:     new Date().toISOString()
  }, null, 2));
});

server.listen(3001, () => {
  console.log('App 1 running on http://localhost:3001');
});