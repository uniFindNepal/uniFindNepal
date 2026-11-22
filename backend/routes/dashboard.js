/**
 * backend/routes/dashboard.js
 *
 * Strictly READ-ONLY (GET/SELECT) homepage discovery & unified search endpoints
 * for uniFindNepal. Uses clean human-readable URL slugs and supports student
 * search synonyms (e.g., 'TU', 'KU', 'IOE', 'IT', 'CSIT', 'BBA', 'doctor').
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const {
  ACADEMIC_CATEGORIES,
  OFFICIAL_WEBSITES,
  classifyCourseCategories,
  toSlug,
  buildUniqueSlugs,
  expandStudentSearchTerms
} = require('../data/academicEnrichment');

/**
 * GET /api/dashboard
 * Returns live database statistics, featured universities, featured campuses,
 * provincial distribution, and the 9 academic categories with course counts.
 */
router.get('/', async (req, res) => {
  try {
    const [[counts]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM UNIVERSITY) AS totalUniversities,
        (SELECT COUNT(*) FROM CAMPUS) AS totalCampuses,
        (SELECT COUNT(*) FROM PROVINCE) AS totalProvinces,
        (SELECT COUNT(*) FROM FACULTY) AS totalFaculties,
        (SELECT COUNT(*) FROM FACULTY_COURSE) AS totalCourses,
        (SELECT COUNT(*) FROM FEDERAL_UNIVERSITY) AS federalUniversities,
        (SELECT COUNT(*) FROM PROVINCIAL_UNIVERSITY) AS provincialUniversities
    `);

    const [provinceRows] = await pool.query(`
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

    const provinceBreakdown = provinceRows.map((p) => ({
      slug: toSlug(p.Province_Name),
      name: p.Province_Name,
      universityCount: Number(p.universityCount) || 0,
      campusCount: Number(p.campusCount) || 0
    }));

    const [uniRows] = await pool.query(`
      SELECT
        u.University_ID,
        u.University_Name,
        u.Headquarters_Location,
        p.Province_Name,
        CASE
          WHEN fu.University_ID IS NOT NULL THEN 'Federal'
          WHEN pu.University_ID IS NOT NULL THEN 'Provincial'
          ELSE 'University'
        END AS Classification,
        (SELECT COUNT(*) FROM CAMPUS c WHERE c.University_ID = u.University_ID) AS campusCount
      FROM UNIVERSITY u
      JOIN PROVINCE p ON u.Province_ID = p.Province_ID
      LEFT JOIN FEDERAL_UNIVERSITY fu ON u.University_ID = fu.University_ID
      LEFT JOIN PROVINCIAL_UNIVERSITY pu ON u.University_ID = pu.University_ID
      ORDER BY campusCount DESC, u.University_Name ASC
      LIMIT 6
    `);

    const featuredUniversities = uniRows.map((u) => ({
      slug: toSlug(u.University_Name),
      imageKey: u.University_ID,
      name: u.University_Name,
      headquarters: u.Headquarters_Location,
      province: u.Province_Name,
      classification: u.Classification,
      campusCount: Number(u.campusCount) || 0,
      officialWebsite: OFFICIAL_WEBSITES[u.University_ID]?.url || null
    }));

    const [allCampusesForSlugs] = await pool.query(
      'SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC'
    );
    const campusSlugs = buildUniqueSlugs(allCampusesForSlugs, 'Campus_Name', 'Campus_ID');

    const [campRows] = await pool.query(`
      SELECT
        c.Campus_ID,
        c.Campus_Name,
        c.Campus_Location,
        u.University_Name,
        p.Province_Name
      FROM CAMPUS c
      JOIN UNIVERSITY u ON c.University_ID = u.University_ID
      JOIN PROVINCE p ON c.Province_ID = p.Province_ID
      WHERE c.Campus_ID IN ('C046', 'C001', 'C062', 'C044', 'C079', 'C030')
      ORDER BY FIELD(c.Campus_ID, 'C046', 'C001', 'C062', 'C044', 'C079', 'C030')
    `);

    const featuredCampuses = campRows.map((c) => ({
      slug: campusSlugs[c.Campus_ID] || toSlug(c.Campus_Name),
      imageKey: c.Campus_ID,
      name: c.Campus_Name,
      location: c.Campus_Location,
      universityName: c.University_Name,
      universitySlug: toSlug(c.University_Name),
      province: c.Province_Name
    }));

    const [allCourses] = await pool.query(`
      SELECT fc.Course_ID, fc.Course_Name, f.Faculty_Name, f.Duration
      FROM FACULTY_COURSE fc
      JOIN FACULTY f ON fc.Faculty_ID = f.Faculty_ID
      ORDER BY fc.Course_ID ASC
    `);

    const categoryCounts = {};
    for (const cat of ACADEMIC_CATEGORIES) {
      categoryCounts[cat.name] = 0;
    }

    for (const row of allCourses) {
      const cats = classifyCourseCategories(row.Course_Name, row.Faculty_Name);
      for (const cName of cats) {
        if (categoryCounts[cName] !== undefined) {
          categoryCounts[cName]++;
        }
      }
    }

    const academicCategories = ACADEMIC_CATEGORIES.map((cat) => ({
      ...cat,
      courseCount: categoryCounts[cat.name] || 0
    }));

    res.json({
      stats: counts,
      provinceBreakdown,
      featuredUniversities,
      featuredCampuses,
      academicCategories
    });
  } catch (error) {
    console.error('Error fetching homepage discovery data:', error.message);
    res.status(500).json({ error: 'Unable to load discovery data.' });
  }
});

/**
 * GET /api/dashboard/search?q=...
 * Unified search across Universities, Campuses, Courses, and Provinces.
 * Expands student abbreviations ('TU', 'KU', 'IOE', 'IT', 'CSIT', 'BBA', 'doctor').
 */
router.get('/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.json({ universities: [], campuses: [], courses: [], provinces: [] });
  }

  try {
    const terms = expandStudentSearchTerms(q);

    const [allUnis] = await pool.query(`
      SELECT u.University_ID, u.University_Name, u.Headquarters_Location, p.Province_Name,
             CASE
               WHEN fu.University_ID IS NOT NULL THEN 'Federal'
               WHEN pu.University_ID IS NOT NULL THEN 'Provincial'
               ELSE 'University'
             END AS Classification
      FROM UNIVERSITY u
      JOIN PROVINCE p ON u.Province_ID = p.Province_ID
      LEFT JOIN FEDERAL_UNIVERSITY fu ON u.University_ID = fu.University_ID
      LEFT JOIN PROVINCIAL_UNIVERSITY pu ON u.University_ID = pu.University_ID
      ORDER BY u.University_Name ASC
    `);

    const [allCampuses] = await pool.query(`
      SELECT c.Campus_ID, c.Campus_Name, c.Campus_Location, u.University_Name, p.Province_Name
      FROM CAMPUS c
      JOIN UNIVERSITY u ON c.University_ID = u.University_ID
      JOIN PROVINCE p ON c.Province_ID = p.Province_ID
      ORDER BY c.Campus_ID ASC
    `);
    const campusSlugs = buildUniqueSlugs(allCampuses, 'Campus_Name', 'Campus_ID');

    const [allCourses] = await pool.query(`
      SELECT fc.Course_ID, fc.Course_Name, f.Faculty_Name, f.Duration
      FROM FACULTY_COURSE fc
      JOIN FACULTY f ON fc.Faculty_ID = f.Faculty_ID
      ORDER BY fc.Course_ID ASC
    `);
    const courseSlugs = buildUniqueSlugs(allCourses, 'Course_Name', 'Course_ID');

    const [allProvs] = await pool.query(`
      SELECT Province_Name FROM PROVINCE ORDER BY Province_ID ASC
    `);

    const matchesAnyTerm = (...fields) => {
      const combined = fields.map((f) => String(f || '').toLowerCase()).join(' ');
      return terms.some((t) => combined.includes(t));
    };

    const universities = allUnis
      .filter((u) => matchesAnyTerm(u.University_Name, u.Headquarters_Location, u.Province_Name))
      .slice(0, 6)
      .map((u) => ({
        slug: toSlug(u.University_Name),
        name: u.University_Name,
        headquarters: u.Headquarters_Location,
        province: u.Province_Name,
        classification: u.Classification
      }));

    const campuses = allCampuses
      .filter((c) => matchesAnyTerm(c.Campus_Name, c.Campus_Location, c.University_Name, c.Province_Name))
      .slice(0, 6)
      .map((c) => ({
        slug: campusSlugs[c.Campus_ID] || toSlug(c.Campus_Name),
        name: c.Campus_Name,
        location: c.Campus_Location,
        universityName: c.University_Name,
        province: c.Province_Name
      }));

    const courses = allCourses
      .filter((c) => {
        const cats = classifyCourseCategories(c.Course_Name, c.Faculty_Name);
        return matchesAnyTerm(c.Course_Name, c.Faculty_Name, cats.join(' '));
      })
      .slice(0, 8)
      .map((c) => ({
        slug: courseSlugs[c.Course_ID] || toSlug(c.Course_Name),
        name: c.Course_Name,
        facultyName: c.Faculty_Name,
        duration: c.Duration,
        categories: classifyCourseCategories(c.Course_Name, c.Faculty_Name)
      }));

    const provinces = allProvs
      .filter((p) => matchesAnyTerm(p.Province_Name))
      .slice(0, 4)
      .map((p) => ({
        slug: toSlug(p.Province_Name),
        name: p.Province_Name
      }));

    res.json({ universities, campuses, courses, provinces });
  } catch (error) {
    console.error('Error performing unified search:', error.message);
    res.status(500).json({ error: 'Search failed.' });
  }
});

module.exports = router;
