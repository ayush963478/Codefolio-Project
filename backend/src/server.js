const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(helmet());
// support one or more client URLs (comma‑separated or hardcoded list)
const allowedOrigins = [];
if (process.env.CLIENT_ORIGIN) {
  // env var may include multiple origins separated by commas
  allowedOrigins.push(...process.env.CLIENT_ORIGIN.split(','));
}
// Common Vite ports (when one is taken, Vite picks the next)
allowedOrigins.push(
  'http://localhost:5173',
);

const isDev = process.env.NODE_ENV !== 'production';

// Validate critical environment variables at startup
function validateEnvVars() {
  const criticalVars = ['JWT_SECRET', 'GEMINI_API_KEY'];
  const missing = criticalVars.filter(v => !process.env[v]);
  if (missing.length > 0 && process.env.NODE_ENV === 'production') {
    console.error('FATAL: Missing critical environment variables:', missing.join(', '));
    process.exit(1);
  }
  if (missing.length > 0) {
    console.warn('WARNING: Missing env vars:', missing.join(', '), '(continuing in dev mode)');
  }
}
validateEnvVars();

// Validate NODE_ENV
const validNodeEnvs = ['development', 'production', 'test'];
if (process.env.NODE_ENV && !validNodeEnvs.includes(process.env.NODE_ENV)) {
  console.warn('WARNING: NODE_ENV should be one of:', validNodeEnvs.join(', '));
}

function isLocalDevOrigin(origin) {
  try {
    const { protocol, hostname } = new URL(origin);
    if (protocol !== 'http:' && protocol !== 'https:') return false;
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (isDev && isLocalDevOrigin(origin)) return callback(null, true);
    callback(new Error(`CORS policy forbids access from ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CodeFolio API running' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/portfolio', require('./routes/portfolio'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/assist', require('./routes/assist'));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codefolio';

async function startServer() {
  try {
    // Connect to MongoDB with timeout
    await mongoose.connect(MONGO_URI, {
      connectTimeoutMS: 10000,
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error', err);
    if (process.env.DISABLE_MEMORY_DB === 'true') {
      process.exit(1);
    }
    try {
      console.log('Falling back to in-memory MongoDB for development...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log('Connected to in-memory MongoDB');
    } catch (memErr) {
      console.error('In-memory MongoDB failed to start', memErr);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();

