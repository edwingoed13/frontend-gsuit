const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5173;

// Mapa de tipos MIME
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  console.log(`Request: ${req.url}`);

  // Para peticiones API, redirigir al backend
  if (req.url.startsWith('/api') || req.url.startsWith('/auth')) {
    res.writeHead(302, { 'Location': `http://localhost:8080${req.url}` });
    res.end();
    return;
  }

  // Servir index.html para rutas SPA
  let filePath = '.' + req.url;
  if (filePath === './') {
    filePath = './index.html';
  }

  // Si no existe el archivo, servir index.html (para SPA routing)
  if (!fs.existsSync(path.join(__dirname, filePath))) {
    filePath = './index.html';
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  fs.readFile(path.join(__dirname, filePath), (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        // Si no encuentra el archivo, servir index.html
        fs.readFile(path.join(__dirname, 'index.html'), (error, content) => {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(content, 'utf-8');
        });
      } else {
        res.writeHead(500);
        res.end('Error del servidor: ' + error.code + ' ..\n');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`
  ========================================
    CEPREUNA Dashboard - Servidor Simple
  ========================================

  🚀 Frontend: http://localhost:${PORT}
  📝 Login: http://localhost:${PORT}/login

  NOTA: Este es un servidor simple de desarrollo.
  Para producción, usa un servidor web real.
  `);
});