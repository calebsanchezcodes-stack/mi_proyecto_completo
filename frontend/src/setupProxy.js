const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://mi-proyecto-completo-1t7q.onrender.com', // tu backend de Render
      changeOrigin: true,
      secure: false,
    })
  );
};
