/**
 * backend/routes/courses.js
 *
 * Strictly READ-ONLY (GET/SELECT) endpoints for exploring courses and academic programs
 * across Nepal. Supports filtering by the 9 student-friendly Academic Categories,
 * Faculty, Degree Level, University, Campus, Duration, Fee Verification status, and search query.
 * Uses clean human-readable URL slugs (e.g. /courses/computer-engineering, /courses/computer-science).
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const {
  ACADEMIC_CATEGORIES,
  classifyCourseCategories,
  getCourseFeeInfo,
  toSlug,
  buildUniqueSlugs,
  expandStudentSearchTerms
} = require('../data/academicEnrichment');

/**
 * GET /api/courses
 * Optional query params:
 *   - search: filter by course name, synonym, or faculty name
 *   - category: filter by one of the 9 academic category names or slugs
 *   - faculty: filter by faculty name or slug
 *   - degreeLevel: filter by degree level (e.g. 'Bachelor', 'Master', 'PhD')
 *   - university: filter by university slug or name
 *   - campus: filter by campus slug or name
 *   - duration: filter by duration keyword (e.g. '4 Years', '2 Years', '5.5 Years')
 *   - feeStatus: 'verified' (only courses with verified national fee schedules)
 */
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim();
    const category = (req.query.category || '').trim().toLowerCase();
    const faculty = (req.query.faculty || '').trim().toLowerCase();
    const degreeLevel = (req.query.degreeLevel || '').trim().toLowerCase();
    const university = (req.query.university || '').trim().toLowerCase();
    const campus = (req.query.campus || '').trim().toLowerCase();
    const duration = (req.query.duration || '').trim().toLowerCase();
    const feeStatus = (req.query.feeStatus || '').trim().toLowerCase();

    const [allForSlugs] = await pool.query(
      'SELECT Course_ID, Course_Name FROM FACULTY_COURSE ORDER BY Course_ID ASC'
    );
    const courseSlugs = buildUniqueSlugs(allForSlugs, 'Course_Name', 'Course_ID');

    const [allCampusesForSlugs] = await pool.query(
      'SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC'
    );
    const campusSlugs = buildUniqueSlugs(allCampusesForSlugs, 'Campus_Name', 'Campus_ID');

    const [rows] = await pool.query(`
      SELECT
        fc.Course_ID,
        fc.Course_Name,
        f.Faculty_ID,
        f.Faculty_Name,
        f.Duration AS facultyDuration,
        (SELECT GROUP_CONCAT(DISTINCT fdl.Degree_Level ORDER BY fdl.Degree_Level SEPARATOR ', ')
         FROM FACULTY_DEGREE_LEVEL fdl
         WHERE fdl.Faculty_ID = f.Faculty_ID) AS degreeLevelsList,
        (SELECT COUNT(DISTINCT cf.Campus_ID)
         FROM CAMPUS_FACULTY cf
         WHERE cf.Faculty_ID = f.Faculty_ID) AS offeringCampusCount,
        (SELECT GROUP_CONCAT(DISTINCT u.University_Name ORDER BY u.University_Name SEPARATOR ' || ')
         FROM CAMPUS_FACULTY cf
         JOIN CAMPUS c ON cf.Campus_ID = c.Campus_ID
         JOIN UNIVERSITY u ON c.University_ID = u.University_ID
         WHERE cf.Faculty_ID = f.Faculty_ID) AS offeringUniversities,
        (SELECT GROUP_CONCAT(DISTINCT c.Campus_ID ORDER BY c.Campus_ID SEPARATOR ',')
         FROM CAMPUS_FACULTY cf
         JOIN CAMPUS c ON cf.Campus_ID = c.Campus_ID
         WHERE cf.Faculty_ID = f.Faculty_ID) AS offeringCampusIds,
        (SELECT GROUP_CONCAT(DISTINCT c.Campus_Name ORDER BY c.Campus_Name SEPARATOR ' || ')
         FROM CAMPUS_FACULTY cf
         JOIN CAMPUS c ON cf.Campus_ID = c.Campus_ID
         WHERE cf.Faculty_ID = f.Faculty_ID) AS offeringCampusNames
      FROM FACULTY_COURSE fc
      JOIN FACULTY f ON fc.Faculty_ID = f.Faculty_ID
      ORDER BY fc.Course_Name ASC
    `);

    let courses = rows.map((r) => {
      const categories = classifyCourseCategories(r.Course_Name, r.Faculty_Name);
      const degrees = r.degreeLevelsList
        ? r.degreeLevelsList.split(', ').filter(Boolean)
        : [];
      const universities = r.offeringUniversities
        ? r.offeringUniversities.split(' || ').filter(Boolean)
        : [];
      const campIds = r.offeringCampusIds ? r.offeringCampusIds.split(',').filter(Boolean) : [];
      const campNames = r.offeringCampusNames ? r.offeringCampusNames.split(' || ').filter(Boolean) : [];
      const campSlugList = campIds.map((id) => campusSlugs[id]).filter(Boolean);
      const feeInfo = getCourseFeeInfo(r.Course_Name, r.Faculty_Name);

      return {
        slug: courseSlugs[r.Course_ID] || toSlug(r.Course_Name),
        name: r.Course_Name,
        facultyName: r.Faculty_Name,
        facultySlug: toSlug(r.Faculty_Name),
        duration: r.facultyDuration || 'Duration varies by degree level',
        categories,
        degreeLevels: degrees,
        offeringCampusCount: Number(r.offeringCampusCount) || 0,
        offeringUniversities: universities,
        offeringCampusNames: campNames,
        offeringCampusSlugs: campSlugList,
        feeInfo
      };
    });

    if (search) {
      const terms = expandStudentSearchTerms(search);
      courses = courses.filter((c) => {
        const hay = `${c.name} ${c.facultyName} ${c.categories.join(' ')} ${c.offeringUniversities.join(' ')}`.toLowerCase();
        return terms.some((t) => hay.includes(t));
      });
    }

    if (category) {
      courses = courses.filter((c) =>
        c.categories.some(
          (cat) => cat.toLowerCase() === category || toSlug(cat) === category
        )
      );
    }

    if (faculty) {
      courses = courses.filter(
        (c) =>
          c.facultyName.toLowerCase() === faculty ||
          c.facultySlug === faculty
      );
    }

    if (degreeLevel) {
      courses = courses.filter((c) =>
        c.degreeLevels.some((d) => d.toLowerCase().includes(degreeLevel))
      );
    }

    if (university) {
      courses = courses.filter((c) =>
        c.offeringUniversities.some(
          (u) => u.toLowerCase() === university || toSlug(u) === university
        )
      );
    }

    if (campus) {
      courses = courses.filter(
        (c) =>
          c.offeringCampusSlugs.some((s) => s === campus) ||
          c.offeringCampusNames.some((n) => n.toLowerCase() === campus || toSlug(n) === campus)
      );
    }

    if (duration) {
      courses = courses.filter((c) => c.duration.toLowerCase().includes(duration));
    }

    if (feeStatus === 'verified') {
      courses = courses.filter((c) => c.feeInfo.status === 'verified');
    }

    res.json({
      categories: ACADEMIC_CATEGORIES,
      courses: courses.map(({ offeringCampusSlugs, offeringCampusNames, ...publicCourse }) => publicCourse)
    });
  } catch (error) {
    console.error('Error fetching courses:', error.message);
    res.status(500).json({ error: 'Failed to retrieve courses.' });
  }
});

/**
 * GET /api/courses/:slug
 * Returns full details for a course by its clean readable URL slug (e.g. 'computer-engineering').
 */
router.get('/:slug', async (req, res) => {
  const targetSlug = req.params.slug.trim().toLowerCase();
  try {
    const [allCourses] = await pool.query(`
      SELECT
        fc.Course_ID,
        fc.Course_Name,
        f.Faculty_ID,
        f.Faculty_Name,
        f.Duration AS facultyDuration
      FROM FACULTY_COURSE fc
      JOIN FACULTY f ON fc.Faculty_ID = f.Faculty_ID
      ORDER BY fc.Course_ID ASC
    `);

    const courseSlugs = buildUniqueSlugs(allCourses, 'Course_Name', 'Course_ID');

    const course = allCourses.find(
      (c) =>
        courseSlugs[c.Course_ID] === targetSlug ||
        toSlug(c.Course_Name) === targetSlug ||
        `${toSlug(c.Course_Name)}-${c.Course_ID.toLowerCase()}` === targetSlug
    );

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    const [allCampusesForSlugs] = await pool.query(
      'SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC'
    );
    const campusSlugs = buildUniqueSlugs(allCampusesForSlugs, 'Campus_Name', 'Campus_ID');

    const [degreeLevels] = await pool.query(
      `SELECT Degree_Level, Duration
       FROM FACULTY_DEGREE_LEVEL
       WHERE Faculty_ID = ?
       ORDER BY Degree_Level ASC`,
      [course.Faculty_ID]
    );

    const [offeringCampuses] = await pool.query(
      `SELECT
        c.Campus_ID,
        c.Campus_Name,
        c.Campus_Location,
        u.University_ID,
        u.University_Name,
        p.Province_Name
       FROM CAMPUS_FACULTY cf
       JOIN CAMPUS c ON cf.Campus_ID = c.Campus_ID
       JOIN UNIVERSITY u ON c.University_ID = u.University_ID
       JOIN PROVINCE p ON c.Province_ID = p.Province_ID
       WHERE cf.Faculty_ID = ?
       ORDER BY u.University_Name ASC, c.Campus_Name ASC`,
      [course.Faculty_ID]
    );

    const [relatedCourses] = await pool.query(
      `SELECT Course_ID, Course_Name
       FROM FACULTY_COURSE
       WHERE Faculty_ID = ? AND Course_ID != ?
       ORDER BY Course_Name ASC`,
      [course.Faculty_ID, course.Course_ID]
    );

    res.json({
      slug: courseSlugs[course.Course_ID] || toSlug(course.Course_Name),
      name: course.Course_Name,
      facultyName: course.Faculty_Name,
      duration: course.facultyDuration || 'Duration varies by degree level',
      categories: classifyCourseCategories(course.Course_Name, course.Faculty_Name),
      feeInfo: getCourseFeeInfo(course.Course_Name, course.Faculty_Name),
      degreeLevels: degreeLevels.map((d) => ({
        level: d.Degree_Level,
        duration: d.Duration || course.facultyDuration || 'Standard duration'
      })),
      offeringCampuses: offeringCampuses.map((c) => ({
        slug: campusSlugs[c.Campus_ID] || toSlug(c.Campus_Name),
        imageKey: c.Campus_ID,
        name: c.Campus_Name,
        location: c.Campus_Location,
        universityName: c.University_Name,
        universitySlug: toSlug(c.University_Name),
        province: c.Province_Name
      })),
      relatedCourses: relatedCourses.map((rc) => ({
        slug: courseSlugs[rc.Course_ID] || toSlug(rc.Course_Name),
        name: rc.Course_Name
      }))
    });
  } catch (error) {
    console.error('Error fetching course details:', error.message);
    res.status(500).json({ error: 'Failed to load course details.' });
  }
});

module.exports = router;
