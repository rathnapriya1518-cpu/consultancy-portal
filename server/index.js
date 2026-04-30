const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/db');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const jobRoutes = require('./routes/jobs');
const adminRoutes = require('./routes/admin');
const applicationRoutes = require('./routes/applications');
const initScheduler = require('./utils/scheduler');

const app = express();

// Database connection & Sync
sequelize.sync()
  .then(() => console.log('✅ SQLite Database Synced Successfully'))
  .catch((err) => console.error('❌ SQLite Sync Error:', err));

// Initialize scheduler
initScheduler();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/applications', applicationRoutes);

// Server
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} (Local Mode)`);
  });
}

// Export the Express app for Vercel serverless deployment
module.exports = app;
