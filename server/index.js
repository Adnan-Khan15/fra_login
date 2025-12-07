// index.js
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { message: 'Too many requests, try later.' } });

app.use(cors({ origin: process.env.BASE_URL || 'http://localhost:5173', credentials: true }));

app.use('/api/auth', authLimiter, authRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`Auth server running on http://localhost:${PORT}`));
