/**
 * backend/routes/provinces.js
 *
 * Strictly READ-ONLY (GET/SELECT) endpoints for exploring higher education
 * by province across Nepal's 7 provinces. Uses clean human-readable URL slugs.
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { OFFICIAL_WEBSITES, toSlug, buildUniqueSlugs } = require('../data/academicEnrichment');

/**
 * GET /api/provinces
 * Returns all 7 provinces with live counts of universities and campuses.
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        p.Province_ID,
        p.Province_Name,
        COUNT(DISTINCT u.University_ID) AS universityCount,
        COUNT(DISTINCT c.Campus_ID) AS campusCount
      FROM PROVINCE p
      LEFT JOIN UNIVERSITY u ON p.Province_ID = u.Province_ID
      LEFT JOIN CAMPUS c ON p.Province_ID = c.Province_ID
      GROUP BY p.Province_ID, p.Province_Name
      ORDER BY p.Province_ID ASC
    `);

    res.json(
      rows.map((p) => ({
        slug: toSlug(p.Province_Name),
        name: p.Province_Name,
        universityCount: Number(p.universityCount) || 0,
        campusCount: Number(p.campusCount) || 0
      }))
    );
  } catch (error) {
    console.error('Error fetching provinces:', error.message);
    res.status(500).json({ error: 'Failed to retrieve provinces.' });
  }
});

/**
 * GET /api/provinces/:slug
 * Returns full details for a single province by its readable name slug (e.g. 'bagmati').
 */
router.get('/:slug', async (req, res) => {
  const targetSlug = req.params.slug.trim().toLowerCase();
  try {
    const [provRows] = await pool.query('SELECT Province_ID, Province_Name FROM PROVINCE');
    const prov = provRows.find(
      (p) => toSlug(p.Province_Name) === targetSlug
    );

    if (!prov) {
      return res.status(404).json({ error: 'Province not found.' });
    }

    const [allCampusesForSlugs] = await pool.query(
      'SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC'
    );
    const campusSlugs = buildUniqueSlugs(allCampusesForSlugs, 'Campus_Name', 'Campus_ID');

    const [universities] = await pool.query(
      `SELECT
        u.University_ID,
        u.University_Name,
        u.Headquarters_Location,
        CASE
          WHEN fu.University_ID IS NOT NULL THEN 'Federal'
          WHEN pu.University_ID IS NOT NULL THEN 'Provincial'
          ELSE 'University'
        END AS Classification,
        (SELECT COUNT(*) FROM CAMPUS c WHERE c.University_ID = u.University_ID) AS campusCount
      FROM UNIVERSITY u
      LEFT JOIN FEDERAL_UNIVERSITY fu ON u.University_ID = fu.University_ID
      LEFT JOIN PROVINCIAL_UNIVERSITY pu ON u.University_ID = pu.University_ID
      WHERE u.Province_ID = ?
      ORDER BY u.University_Name ASC`,
      [prov.Province_ID]
    );

    const [campuses] = await pool.query(
      `SELECT
        c.Campus_ID,
        c.Campus_Name,
        c.Campus_Location,
        u.University_Name
      FROM CAMPUS c
      JOIN UNIVERSITY u ON c.University_ID = u.University_ID
      WHERE c.Province_ID = ?
      ORDER BY c.Campus_Name ASC`,
      [prov.Province_ID]
    );

    res.json({
      slug: toSlug(prov.Province_Name),
      name: prov.Province_Name,
      universities: universities.map((u) => ({
        slug: toSlug(u.University_Name),
        imageKey: u.University_ID,
        name: u.University_Name,
        headquarters: u.Headquarters_Location,
        classification: u.Classification,
        campusCount: Number(u.campusCount) || 0,
        officialWebsite: OFFICIAL_WEBSITES[u.University_ID]?.url || null
      })),
      campuses: campuses.map((c) => ({
        slug: campusSlugs[c.Campus_ID] || toSlug(c.Campus_Name),
        imageKey: c.Campus_ID,
        name: c.Campus_Name,
        location: c.Campus_Location,
        universityName: c.University_Name,
        universitySlug: toSlug(c.University_Name)
      }))
    });
  } catch (error) {
    console.error('Error fetching province details:', error.message);
    res.status(500).json({ error: 'Failed to load province details.' });
  }
});

module.exports = router;
