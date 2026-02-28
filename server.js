const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 5173;

// Proxy para el API backend
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:8080',
  changeOrigin: true,
}));

app.use('/auth', createProxyMiddleware({
  target: 'http://localhost:8080',
  changeOrigin: true,
}));

// Servir archivos estáticos desde dist (para producción)
app.use(express.static(path.join(__dirname, 'dist')));

// Ruta catch-all para SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`
  ========================================
    CEPREUNA Dashboard está ejecutándose
  ========================================

  🚀 Frontend: http://localhost:${PORT}
  📝 Login: http://localhost:${PORT}/login

  Asegúrate de que el backend esté corriendo en:
  🔧 Backend: http://localhost:8080
  `);
});