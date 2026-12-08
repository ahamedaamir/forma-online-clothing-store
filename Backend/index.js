require('dotenv').config();
const express = require('express');
const cors = require('cors');

const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth');
const cartRoutes = require('./routes/cart');
const payhere = require('./routes/payhere');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString().slice(11, 19);
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Forma E-Commerce Backend API',
    version: '1.0.0',
  });
});

// Mount Routes
app.post('/api/cart/checkout', (req, res) => {
  res.status(410).json({
    success: false,
    message: 'This checkout endpoint is retired. Use /api/checkout/create-order.',
  });
});
app.post('/api/checkout/create-order', payhere.createOrder);
app.post('/api/payhere/notify', payhere.notify);
app.post('/api/payhere/sandbox-confirm', payhere.confirmSandboxOrder);
app.post('/api/payhere/sandbox-confirm/:id', payhere.confirmSandboxOrder);
app.get('/api/orders', payhere.getAllOrders);
app.get('/api/orders/:id', payhere.getOrder);
app.patch('/api/orders/:id/status', payhere.updateOrderStatus);
app.put('/api/orders/:id/status', payhere.updateOrderStatus);
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Forma E-Commerce API is running',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      latestStyles: '/api/products/latest-styles',
      auth: '/api/auth',
      cart: '/api/cart',
      checkout: '/api/checkout/create-order',
      payhereNotify: '/api/payhere/notify',
      orderStatus: '/api/orders/:id',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Forma Backend Server is listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
