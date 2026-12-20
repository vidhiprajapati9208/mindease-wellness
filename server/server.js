const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL: JWT_SECRET is not defined in environment variables.');
  process.exit(1);
}

const { connectDB, getStatus } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Behind Render / reverse proxy so secure cookies & rate-limit IPs work accurately
app.set('trust proxy', 1);

const DEFAULT_PROD_ORIGIN = 'https://mindease-wellness-xi.vercel.app';

// Strict CORS with credentials for Vercel frontend + local dev
const parseAllowedOrigins = () => {
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (process.env.NODE_ENV === 'production') {
    if (configured.length === 0) {
      configured.push(DEFAULT_PROD_ORIGIN);
    }
  } else {
    ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'].forEach((devOrigin) => {
      if (!configured.includes(devOrigin)) {
        configured.push(devOrigin);
      }
    });
  }

  return configured;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // Allow curl / server-to-server requests without Origin
    const allowed = parseAllowedOrigins();
    const normalizedOrigin = origin.trim().replace(/\/+$/, '');
    if (allowed.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    const err = new Error(`Origin not allowed by CORS: ${origin}`);
    err.status = 403;
    err.blockedOrigin = normalizedOrigin;
    err.allowedOrigins = allowed;
    return callback(err);
  },
  credentials: true,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(cookieParser());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const teamRoutes = require('./routes/teamRoutes');
const therapistRoutes = require('./routes/therapistRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const blogRoutes = require('./routes/blogRoutes');
const contactRoutes = require('./routes/contactRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/therapists', therapistRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (req, res) => {
  res.json({
    system: 'MindEase Wellness System API',
    status: 'online',
    database: getStatus() ? 'Connected (Atlas Cloud)' : 'Offline / Standby',
    version: '2.0.0',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'MindEase Wellness System API',
    database: getStatus() ? 'Connected (Atlas Cloud)' : 'Offline / Standby',
    dbConnected: getStatus(),
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Clean JSON 403 response for CORS rejections (never leak stack traces)
app.use((err, req, res, next) => {
  if (err && err.blockedOrigin) {
    console.warn(
      `CORS blocked origin: ${err.blockedOrigin} | Allowed: ${err.allowedOrigins.join(', ')}`
    );
    return res.status(403).json({
      message: 'CORS policy blocked this request origin.',
    });
  }
  return next(err);
});

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 MindEase Backend Server running on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
