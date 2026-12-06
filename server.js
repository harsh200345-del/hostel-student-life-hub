const http = require('http');
const fs = require('fs');
const path = require('path');

function resolveLocalModule(name) {
  const inSrc = path.join(__dirname, 'src', name);
  if (fs.existsSync(inSrc)) return require(inSrc);
  const inRoot = path.join(__dirname, name);
  if (fs.existsSync(inRoot)) return require(inRoot);
  throw new Error(`Missing required module "${name}". Ensure the "src/" folder (auth.js, store.js, routes.js) is uploaded to your repository.`);
}

const { Store } = resolveLocalModule('store.js');
const { handleApi } = resolveLocalModule('routes.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const PUBLIC_FILES = new Set([
  'index.html',
  'styles.css',
  'app.js',
  'student-views.js',
  'manager-views.js',
  'local-demo.js'
]);

function createAppServer({ dataFile = path.join(__dirname, 'data', 'store.json') } = {}) {
  const store = new Store(dataFile);
  const hasPublicFolder = fs.existsSync(path.join(__dirname, 'public'));
  const publicDir = hasPublicFolder ? path.join(__dirname, 'public') : __dirname;

  const server = http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname.startsWith('/api/')) {
      return handleApi(req, res, store, pathname);
    }

    const reqName = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    let filePath = path.join(publicDir, reqName);
    if (!filePath.startsWith(publicDir)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    const isAllowedFlatFile = hasPublicFolder || PUBLIC_FILES.has(reqName);
    if (!isAllowedFlatFile || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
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
  const HOST = process.env.HOST || '0.0.0.0';
  const { server } = createAppServer();
  server.listen(PORT, HOST, () => {
    console.log(`Hostel & Student Life Hub running at http://${HOST}:${PORT}`);
  });
}

module.exports = { createAppServer };
