/**
 * backend/routes/universities.js
 *
 * Strictly READ-ONLY (GET/SELECT) endpoints for exploring universities in Nepal.
 * Uses clean human-readable URL slugs (e.g. /universities/tribhuvan-university).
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
 * GET /api/universities
 * Optional query params:
 *   - search: filter by university name, abbreviation (TU, KU, PU), or headquarters
 *   - province: filter by Province_Name or slug
 *   - classification: 'Federal' | 'Provincial'
 *   - sort: 'name' | 'campuses-desc'
 */
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const province = (req.query.province || '').trim().toLowerCase();
    const classification = (req.query.classification || '').trim();
    const sort = (req.query.sort || 'name').trim();

    const [rows] = await pool.query(`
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
        (SELECT COUNT(*) FROM CAMPUS c WHERE c.University_ID = u.University_ID) AS campusCount,
        (SELECT GROUP_CONCAT(uce.Contact_Email ORDER BY uce.Contact_Email SEPARATOR ', ')
         FROM UNIVERSITY_CONTACT_EMAIL uce
         WHERE uce.University_ID = u.University_ID) AS contactEmails
      FROM UNIVERSITY u
      JOIN PROVINCE p ON u.Province_ID = p.Province_ID
      LEFT JOIN FEDERAL_UNIVERSITY fu ON u.University_ID = fu.University_ID
      LEFT JOIN PROVINCIAL_UNIVERSITY pu ON u.University_ID = pu.University_ID
      ORDER BY u.University_Name ASC
    `);

    let universities = rows.map((u) => ({
      slug: toSlug(u.University_Name),
      imageKey: u.University_ID,
      name: u.University_Name,
      headquarters: u.Headquarters_Location,
      province: u.Province_Name,
      provinceSlug: toSlug(u.Province_Name),
      classification: u.Classification,
      campusCount: Number(u.campusCount) || 0,
      emails: u.contactEmails ? u.contactEmails.split(', ').filter(Boolean) : [],
      officialWebsite: OFFICIAL_WEBSITES[u.University_ID]?.url || null
    }));

    if (search) {
      const terms = expandStudentSearchTerms(search);
      universities = universities.filter((u) => {
        const hay = `${u.name} ${u.headquarters} ${u.province}`.toLowerCase();
        return terms.some((t) => hay.includes(t));
      });
    }

    if (province) {
      const cleanProv = province.replace(/-/g, ' ');
      universities = universities.filter(
        (u) => u.province.toLowerCase() === cleanProv || u.provinceSlug === province
      );
    }

    if (classification === 'Federal' || classification === 'Provincial') {
      universities = universities.filter((u) => u.classification === classification);
    }

    if (sort === 'campuses-desc') {
      universities.sort((a, b) => b.campusCount - a.campusCount || a.name.localeCompare(b.name));
    }

    res.json(universities);
  } catch (error) {
    console.error('Error fetching universities:', error.message);
    res.status(500).json({ error: 'Failed to retrieve universities.' });
  }
});

/**
 * GET /api/universities/:slug
 * Looks up a single university by its readable URL slug (e.g. 'tribhuvan-university').
 */
router.get('/:slug', async (req, res) => {
  const targetSlug = req.params.slug.trim().toLowerCase();
  try {
    const [allUnis] = await pool.query(`
      SELECT
        u.University_ID,
        u.University_Name,
        u.Headquarters_Location,
        p.Province_Name,
        CASE
          WHEN fu.University_ID IS NOT NULL THEN 'Federal'
          WHEN pu.University_ID IS NOT NULL THEN 'Provincial'
          ELSE 'University'
        END AS Classification
      FROM UNIVERSITY u
      JOIN PROVINCE p ON u.Province_ID = p.Province_ID
      LEFT JOIN FEDERAL_UNIVERSITY fu ON u.University_ID = fu.University_ID
      LEFT JOIN PROVINCIAL_UNIVERSITY pu ON u.University_ID = pu.University_ID
    `);

    const uni = allUnis.find(
      (u) => toSlug(u.University_Name) === targetSlug || u.University_ID.toLowerCase() === targetSlug
    );

    if (!uni) {
      return res.status(404).json({ error: 'University not found.' });
    }

    const [allCampusesForSlugs] = await pool.query(
      'SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC'
    );
    const campusSlugs = buildUniqueSlugs(allCampusesForSlugs, 'Campus_Name', 'Campus_ID');

    const [allCoursesForSlugs] = await pool.query(
      'SELECT Course_ID, Course_Name FROM FACULTY_COURSE ORDER BY Course_ID ASC'
    );
    const courseSlugs = buildUniqueSlugs(allCoursesForSlugs, 'Course_Name', 'Course_ID');

    const [emails] = await pool.query(
      `SELECT Contact_Email
       FROM UNIVERSITY_CONTACT_EMAIL
       WHERE University_ID = ?
       ORDER BY Contact_Email ASC`,
      [uni.University_ID]
    );

    const [campuses] = await pool.query(
      `SELECT
        c.Campus_ID,
        c.Campus_Name,
        c.Campus_Location,
        p.Province_Name
       FROM CAMPUS c
       JOIN PROVINCE p ON c.Province_ID = p.Province_ID
       WHERE c.University_ID = ?
       ORDER BY c.Campus_Name ASC`,
      [uni.University_ID]
    );

    const [courses] = await pool.query(
      `SELECT DISTINCT
        fc.Course_ID,
        fc.Course_Name,
        f.Faculty_Name,
        f.Duration
       FROM CAMPUS c
       JOIN CAMPUS_FACULTY cf ON c.Campus_ID = cf.Campus_ID
       JOIN FACULTY f ON cf.Faculty_ID = f.Faculty_ID
       JOIN FACULTY_COURSE fc ON f.Faculty_ID = fc.Faculty_ID
       WHERE c.University_ID = ?
       ORDER BY fc.Course_Name ASC`,
      [uni.University_ID]
    );

    res.json({
      slug: toSlug(uni.University_Name),
      imageKey: uni.University_ID,
      name: uni.University_Name,
      headquarters: uni.Headquarters_Location,
      province: uni.Province_Name,
      provinceSlug: toSlug(uni.Province_Name),
      classification: uni.Classification,
      officialWebsite: OFFICIAL_WEBSITES[uni.University_ID]?.url || null,
      websiteVerifiedDate: OFFICIAL_WEBSITES[uni.University_ID]?.verifiedDate || null,
      emails: emails.map((e) => e.Contact_Email),
      campuses: campuses.map((c) => ({
        slug: campusSlugs[c.Campus_ID] || toSlug(c.Campus_Name),
        imageKey: c.Campus_ID,
        name: c.Campus_Name,
        location: c.Campus_Location,
        province: c.Province_Name
      })),
      courses: courses.map((cr) => ({
        slug: courseSlugs[cr.Course_ID] || toSlug(cr.Course_Name),
        name: cr.Course_Name,
        facultyName: cr.Faculty_Name,
        duration: cr.Duration,
        categories: classifyCourseCategories(cr.Course_Name, cr.Faculty_Name)
      }))
    });
  } catch (error) {
    console.error('Error fetching university details:', error.message);
    res.status(500).json({ error: 'Failed to load university details.' });
  }
});

module.exports = router;
