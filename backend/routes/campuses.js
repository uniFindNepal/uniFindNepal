/**
 * backend/routes/campuses.js
 *
 * Strictly READ-ONLY (GET/SELECT) endpoints for exploring constituent campuses
 * across Nepal. Uses clean human-readable URL slugs (e.g. /campuses/pulchowk-campus)
 * and never exposes Campus_ID in UI payloads or URLs.
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const {
  OFFICIAL_WEBSITES,
  classifyCourseCategories,
  toSlug,
  buildUniqueSlugs,
  expandStudentSearchTerms
} = require('../data/academicEnrichment');

/**
 * GET /api/campuses
 * Optional query params:
 *   - search: filter by campus name, city, or offered discipline
 *   - university: filter by university slug or name
 *   - province: filter by province name or slug
 */
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const university = (req.query.university || '').trim().toLowerCase();
    const province = (req.query.province || '').trim().toLowerCase();

    const [allForSlugs] = await pool.query(
      'SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC'
    );
    const campusSlugs = buildUniqueSlugs(allForSlugs, 'Campus_Name', 'Campus_ID');

    const [rows] = await pool.query(`
      SELECT
        c.Campus_ID,
        c.Campus_Name,
        c.Campus_Location,
        u.University_ID,
        u.University_Name,
        p.Province_Name,
        (SELECT GROUP_CONCAT(DISTINCT f.Faculty_Name ORDER BY f.Faculty_Name SEPARATOR ' • ')
         FROM CAMPUS_FACULTY cf
         JOIN FACULTY f ON cf.Faculty_ID = f.Faculty_ID
         WHERE cf.Campus_ID = c.Campus_ID) AS facultiesSummary
      FROM CAMPUS c
      JOIN UNIVERSITY u ON c.University_ID = u.University_ID
      JOIN PROVINCE p ON c.Province_ID = p.Province_ID
      ORDER BY c.Campus_Name ASC
    `);

    let campuses = rows.map((c) => ({
      slug: campusSlugs[c.Campus_ID] || toSlug(c.Campus_Name),
      imageKey: c.Campus_ID,
      name: c.Campus_Name,
      location: c.Campus_Location,
      universityName: c.University_Name,
      universitySlug: toSlug(c.University_Name),
      province: c.Province_Name,
      provinceSlug: toSlug(c.Province_Name),
      facultiesSummary: c.facultiesSummary || null
    }));

    if (search) {
      const terms = expandStudentSearchTerms(search);
      campuses = campuses.filter((c) => {
        const hay = `${c.name} ${c.location} ${c.universityName} ${c.province} ${c.facultiesSummary || ''}`.toLowerCase();
        return terms.some((t) => hay.includes(t));
      });
    }

    if (province) {
      const cleanProv = province.replace(/-/g, ' ');
      campuses = campuses.filter(
        (c) => c.province.toLowerCase() === cleanProv || c.provinceSlug === province
      );
    }

    if (university) {
      campuses = campuses.filter(
        (c) =>
          c.universitySlug === university ||
          c.universityName.toLowerCase() === university
      );
    }

    res.json(campuses);
  } catch (error) {
    console.error('Error fetching campuses:', error.message);
    res.status(500).json({ error: 'Failed to retrieve campuses.' });
  }
});

/**
 * GET /api/campuses/:slug
 * Returns full details for a single campus by its readable URL slug (e.g. 'pulchowk-campus').
 */
router.get('/:slug', async (req, res) => {
  const targetSlug = req.params.slug.trim().toLowerCase();
  try {
    const [allCampuses] = await pool.query(`
      SELECT
        c.Campus_ID,
        c.Campus_Name,
        c.Campus_Location,
        u.University_ID,
        u.University_Name,
        u.Headquarters_Location,
        p.Province_Name,
        CASE
          WHEN fu.University_ID IS NOT NULL THEN 'Federal'
          WHEN pu.University_ID IS NOT NULL THEN 'Provincial'
          ELSE 'University'
        END AS University_Classification
      FROM CAMPUS c
      JOIN UNIVERSITY u ON c.University_ID = u.University_ID
      JOIN PROVINCE p ON c.Province_ID = p.Province_ID
      LEFT JOIN FEDERAL_UNIVERSITY fu ON u.University_ID = fu.University_ID
      LEFT JOIN PROVINCIAL_UNIVERSITY pu ON u.University_ID = pu.University_ID
      ORDER BY c.Campus_ID ASC
    `);

    const campusSlugs = buildUniqueSlugs(allCampuses, 'Campus_Name', 'Campus_ID');

    const campus = allCampuses.find(
      (c) =>
        campusSlugs[c.Campus_ID] === targetSlug ||
        toSlug(c.Campus_Name) === targetSlug ||
        `${toSlug(c.Campus_Name)}-${c.Campus_ID.toLowerCase()}` === targetSlug
    );

    if (!campus) {
      return res.status(404).json({ error: 'Campus not found.' });
    }

    const [allCoursesForSlugs] = await pool.query(
      'SELECT Course_ID, Course_Name FROM FACULTY_COURSE ORDER BY Course_ID ASC'
    );
    const courseSlugs = buildUniqueSlugs(allCoursesForSlugs, 'Course_Name', 'Course_ID');

    const [faculties] = await pool.query(
      `SELECT
        f.Faculty_ID,
        f.Faculty_Name,
        f.Duration
      FROM CAMPUS_FACULTY cf
      JOIN FACULTY f ON cf.Faculty_ID = f.Faculty_ID
      WHERE cf.Campus_ID = ?
      ORDER BY f.Faculty_Name ASC`,
      [campus.Campus_ID]
    );

    const [courses] = await pool.query(
      `SELECT
        fc.Course_ID,
        fc.Course_Name,
        f.Faculty_Name,
        f.Duration
      FROM CAMPUS_FACULTY cf
      JOIN FACULTY f ON cf.Faculty_ID = f.Faculty_ID
      JOIN FACULTY_COURSE fc ON f.Faculty_ID = fc.Faculty_ID
      WHERE cf.Campus_ID = ?
      ORDER BY fc.Course_Name ASC`,
      [campus.Campus_ID]
    );

    const [degreeLevels] = await pool.query(
      `SELECT DISTINCT
        fdl.Degree_Level,
        fdl.Duration,
        f.Faculty_Name
      FROM CAMPUS_FACULTY cf
      JOIN FACULTY f ON cf.Faculty_ID = f.Faculty_ID
      JOIN FACULTY_DEGREE_LEVEL fdl ON f.Faculty_ID = fdl.Faculty_ID
      WHERE cf.Campus_ID = ?
      ORDER BY fdl.Degree_Level ASC`,
      [campus.Campus_ID]
    );

    res.json({
      slug: campusSlugs[campus.Campus_ID] || toSlug(campus.Campus_Name),
      imageKey: campus.Campus_ID,
      name: campus.Campus_Name,
      location: campus.Campus_Location,
      province: campus.Province_Name,
      provinceSlug: toSlug(campus.Province_Name),
      university: {
        name: campus.University_Name,
        slug: toSlug(campus.University_Name),
        headquarters: campus.Headquarters_Location,
        classification: campus.University_Classification,
        officialWebsite: OFFICIAL_WEBSITES[campus.University_ID]?.url || null
      },
      faculties: faculties.map((f) => ({
        name: f.Faculty_Name,
        duration: f.Duration
      })),
      courses: courses.map((cr) => ({
        slug: courseSlugs[cr.Course_ID] || toSlug(cr.Course_Name),
        name: cr.Course_Name,
        facultyName: cr.Faculty_Name,
        duration: cr.Duration,
        categories: classifyCourseCategories(cr.Course_Name, cr.Faculty_Name)
      })),
      degreeLevels: degreeLevels.map((d) => ({
        level: d.Degree_Level,
        duration: d.Duration,
        facultyName: d.Faculty_Name
      }))
    });
  } catch (error) {
    console.error('Error fetching campus details:', error.message);
    res.status(500).json({ error: 'Failed to load campus details.' });
  }
});

module.exports = router;
