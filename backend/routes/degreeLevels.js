/**
 * backend/routes/degreeLevels.js
 *
 * Strictly READ-ONLY (GET/SELECT) endpoints for browsing available degree levels.
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../db');

router.get('/', async (req, res) => {
  try {
    const [summary] = await pool.query(`
      SELECT
        fdl.Degree_Level AS level,
        COUNT(*) AS facultyCount
      FROM FACULTY_DEGREE_LEVEL fdl
      GROUP BY fdl.Degree_Level
      ORDER BY facultyCount DESC, fdl.Degree_Level ASC
    `);

    res.json(summary);
  } catch (error) {
    console.error('Error fetching degree levels:', error.message);
    res.status(500).json({ error: 'Failed to retrieve degree levels.' });
  }
});

module.exports = router;
