/**
 * backend/routes/faculties.js
 *
 * Strictly READ-ONLY (GET/SELECT) endpoints for browsing academic faculties.
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { toSlug } = require('../data/academicEnrichment');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        f.Faculty_ID,
        f.Faculty_Name,
        f.Duration,
        (SELECT COUNT(*) FROM FACULTY_COURSE fc WHERE fc.Faculty_ID = f.Faculty_ID) AS courseCount,
        (SELECT COUNT(*) FROM CAMPUS_FACULTY cf WHERE cf.Faculty_ID = f.Faculty_ID) AS campusCount
      FROM FACULTY f
      ORDER BY f.Faculty_Name ASC
    `);

    res.json(
      rows.map((f) => ({
        slug: toSlug(f.Faculty_Name),
        name: f.Faculty_Name,
        duration: f.Duration,
        courseCount: Number(f.courseCount) || 0,
        campusCount: Number(f.campusCount) || 0
      }))
    );
  } catch (error) {
    console.error('Error fetching faculties:', error.message);
    res.status(500).json({ error: 'Failed to retrieve faculties.' });
  }
});

module.exports = router;
