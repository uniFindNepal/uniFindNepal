const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { testConnection } = require('./db');
const dashboardRoutes = require('./routes/dashboard');
const universitiesRoutes = require('./routes/universities');
const campusesRoutes = require('./routes/campuses');
const provincesRoutes = require('./routes/provinces');
const facultiesRoutes = require('./routes/faculties');
const coursesRoutes = require('./routes/courses');
const degreeLevelsRoutes = require('./routes/degreeLevels');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());

// Enforce read-only access on all API routes
app.use('/api', (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({
      error: 'Method Not Allowed. uniFindNepal is a strictly read-only public exploration platform.'
    });
  }
  next();
});

const frontendDist = path.join(__dirname, '../frontend/dist');
const frontendIndex = path.join(frontendDist, 'index.html');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
}

app.get('/api/health', async (req, res) => {
  try {
    const dbInfo = await testConnection();
    res.json({
      status: 'connected',
      mode: 'read-only',
      platform: 'uniFindNepal',
      database: dbInfo.db
    });
  } catch (error) {
    res.status(500).json({
      status: 'disconnected',
      error: 'Unable to reach database.'
    });
  }
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/universities', universitiesRoutes);
app.use('/api/campuses', campusesRoutes);
app.use('/api/provinces', provincesRoutes);
app.use('/api/faculties', facultiesRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/degree-levels', degreeLevelsRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Fallback to built React SPA for client-side routes
app.use((req, res) => {
  if (fs.existsSync(frontendIndex)) {
    return res.sendFile(frontendIndex);
  }
  res.json({
    platform: 'uniFindNepal',
    mode: 'read-only',
    endpoints: [
      '/api/health',
      '/api/dashboard',
      '/api/dashboard/search?q=',
      '/api/universities',
      '/api/campuses',
      '/api/provinces',
      '/api/faculties',
      '/api/courses',
      '/api/degree-levels'
    ]
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`uniFindNepal running in READ-ONLY mode at http://localhost:${PORT}`);
  });
}

module.exports = app;
