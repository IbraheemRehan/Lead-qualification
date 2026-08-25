/**
 * Lead Qualification CRM Gateway & AI Routing Backend Server
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const qualificationRoutes = require('./routes/qualificationRoutes');

const app = express();
const PORT = process.env.PORT || 5060;

// Security & Global Middlewares
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:3000', 'http://127.0.0.1:5173', 'http://127.0.0.1:5176'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('[:date[iso]] :method :url :status :response-time ms'));
}

// Health & Telemetry
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'Lead Qualification AI & Stage Routing Engine',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
    hubspotIntegration: 'Active (Simulated/Live Hybrid)',
    slackAlerts: 'Active'
  });
});

// Mount Routes
app.use('/api', qualificationRoutes);

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: { message: `Route ${req.method} ${req.originalUrl} not found.` }
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Qualification Server Error]:', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n============================================================`);
  console.log(` 🎯 AI Lead Qualification & Pipeline Engine Live!`);
  console.log(`============================================================`);
  console.log(` 🚀 Server Port:          http://localhost:${PORT}`);
  console.log(` 📥 Inbound Intake Hook:  http://localhost:${PORT}/api/leads/qualify`);
  console.log(` 🧪 AI Message Analyzer:  http://localhost:${PORT}/api/leads/analyze-message`);
  console.log(` 📊 Pipeline Analytics:   http://localhost:${PORT}/api/analytics/dashboard`);
  console.log(` 📋 Kanban Leads:         http://localhost:${PORT}/api/leads`);
  console.log(`============================================================\n`);
});

module.exports = { app, server };
