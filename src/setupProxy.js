// Dev-only proxy (used by `npm start`, ignored in production builds).
// Forwards /api/* to the backend and removes the browser's Origin header,
// because the backend answers 403 {"error":"Origin not allowed"} for http://localhost:3000.
// Production still needs the backend to allow the real site's origin.
const { createProxyMiddleware } = require("http-proxy-middleware");

const TARGET = process.env.API_PROXY_TARGET || "http://82.112.234.108:3006";

module.exports = function setupProxy(app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: TARGET,
      changeOrigin: true,
      logLevel: "warn",
      onProxyReq: (proxyReq) => {
        proxyReq.removeHeader("origin");
        proxyReq.removeHeader("referer");
      }
    })
  );
};
