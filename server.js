const http = require('http');
const fs = require('fs');
const path = require('path');
const { Store } = require('./src/store');
const { handleApi } = require('./src/routes');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function createAppServer({ dataFile = path.join(__dirname, 'data', 'store.json') } = {}) {
  const store = new Store(dataFile);
  const publicDir = path.join(__dirname, 'public');

  const server = http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname.startsWith('/api/')) {
      return handleApi(req, res, store, pathname);
    }

    // Serve static files or SPA routes
    let filePath = path.join(publicDir, pathname === '/' ? 'index.html' : pathname);
    if (!filePath.startsWith(publicDir)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(publicDir, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });

  return { server, store };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT || 3000);
  const { server } = createAppServer();
  server.listen(PORT, () => {
    console.log(`Hostel & Student Life Hub running at http://localhost:${PORT}`);
  });
}

module.exports = { createAppServer };
