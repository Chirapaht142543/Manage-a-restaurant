import express from 'express';
import cors from 'cors';
import tableRoutes from './routes/tableRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

// Midlewares
app.use(cors());
app.use(express.json());

// Routes mapping
app.use('/api/tables', tableRoutes);
app.use('/api/auth', authRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);

  const status = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal Server Error' 
    : err.message || 'Something went wrong';

  res.status(status).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});

export default app;
