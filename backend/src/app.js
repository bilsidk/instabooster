const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes        = require('./routes/auth');
const userRoutes        = require('./routes/users');
const accountRoutes     = require('./routes/accounts');
const retentionRoutes   = require('./routes/retention');
const taskRoutes        = require('./routes/tasks');
const transactionRoutes = require('./routes/transactions');
const adminRoutes       = require('./routes/admin');
const { errorHandler }  = require('./middleware/errorHandler');
const { initOnBoot }    = require('./services/settingsService');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') || '*' }));

app.use(express.json({ limit: '10kb' }));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
  // The OAuth status poll has its own (much larger) limiter — one sign-in fires
  // ~200 polls, which would consume this entire budget on its own.
  skip: (req) => req.path === '/auth/instagram/status',
});

// Brute-force protection for STARTING a sign-in. Deliberately strict.
//
// `skip` exempts the OAuth status poll. The web client polls /auth/instagram/status
// every 1.5s for up to 5 minutes while the popup is open, so with the poll counted
// a single legitimate sign-in exhausted a 10-request budget in ~15 seconds and the
// user got "Too many sign-in attempts" while doing nothing wrong.
//
// Exempting it is safe: the poll requires the exact unguessable `sid` (a client
// generated state string), returns only {ready:false} for anything it doesn't
// recognise, and consumes its session on success — there is nothing to brute force.
// The poll gets its own generous limiter below so it still can't be used to flood.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many sign-in attempts' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/instagram/status',
});

// Sized for the client's real behaviour: 1.5s interval x 5 min = ~200 polls per
// sign-in, doubled for a retry, plus headroom for several devices behind one NAT IP.
const authPollLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: { error: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
});

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { error: 'Too many admin requests' },
  standardHeaders: true,
  legacyHeaders: false,
});

// The OAuth status poll is mounted BEFORE the global limiter and carries its own,
// because the client fires ~200 of them per sign-in and the 200-request global
// budget would otherwise be spent by one login. See authPollLimiter above.
app.use('/auth/instagram/status', authPollLimiter);

app.use(globalLimiter);

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/auth',         authLimiter,    authRoutes);
app.use('/users',                        userRoutes);
app.use('/accounts',                     accountRoutes);
app.use('/retention',                    retentionRoutes);
app.use('/tasks',        taskRoutes);
app.use('/transactions',                 transactionRoutes);
app.use('/admin',        adminLimiter,   adminRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

initOnBoot();

module.exports = app;