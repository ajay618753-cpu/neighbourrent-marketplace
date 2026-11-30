/**
 * NeighbourRent 3.0 - Standalone Node.js Payment API Server
 * Can be run via: node server/standalone.js
 * Default Port: 3001 (or process.env.PORT)
 */

import http from 'http';
import { createPaymentMiddleware } from './paymentMiddleware.js';
import { paymentConfig } from './paymentConfig.js';

const PORT = process.env.PORT || 3001;
const middleware = createPaymentMiddleware();

const server = http.createServer((req, res) => {
  middleware(req, res, () => {
    // If not handled by /api/payments, return basic health/index
    if (req.url === '/' || req.url === '/health') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          status: 'ok',
          service: 'NeighbourRent Payment Gateway API',
          mode: paymentConfig.mode,
          isRealGateway: paymentConfig.isRealRazorpayConfigured(),
          timestamp: new Date().toISOString(),
        })
      );
    } else {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'NOT_FOUND', path: req.url }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`======================================================================`);
  console.log(` NeighbourRent 3.0 Payment Gateway API Server`);
  console.log(` Listening on: http://localhost:${PORT}`);
  console.log(` Gateway Provider: Razorpay (${paymentConfig.mode.toUpperCase()} MODE)`);
  console.log(` Live Key Configured: ${paymentConfig.isRealRazorpayConfigured() ? 'YES' : 'NO (Sandbox Simulation Mode)'}`);
  console.log(` Route Marketplace Payouts: ${paymentConfig.isRouteEnabled ? 'ENABLED' : 'DISABLED (Pending Merchant Approval)'}`);
  console.log(`======================================================================`);
});

export default server;
