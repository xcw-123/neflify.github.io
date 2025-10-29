#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const root = path.resolve(__dirname, 'dist', 'static');
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.map': 'application/octet-stream',
  '.txt': 'text/plain',
};

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const ctype = mime[ext] || 'application/octet-stream';
  const stream = fs.createReadStream(filePath);
  stream.on('open', () => {
    res.writeHead(200, { 'Content-Type': ctype });
  });
  stream.on('error', () => {
    res.writeHead(500);
    res.end('Server error');
  });
  stream.pipe(res);
}

const indexPath = path.join(root, 'index.html');

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url);
  let pathname = decodeURIComponent(parsed.pathname || '/');

  if (pathname === '/') {
    return sendFile(res, indexPath);
  }

  let filePath = path.join(root, pathname);

  // prevent path traversal
  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    const idx = path.join(filePath, 'index.html');
    if (fs.existsSync(idx)) return sendFile(res, idx);
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return sendFile(res, filePath);
  }

  // SPA fallback
  return sendFile(res, indexPath);
});

server.listen(port, () => {
  console.log(`Preview server running: http://localhost:${port}/`);
  console.log(`Serving directory: ${root}`);
});