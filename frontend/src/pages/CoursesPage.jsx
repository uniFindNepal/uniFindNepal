import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { CourseCard } from '../components/Cards';

const PAGE_SIZE = 20;

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [campuses, setCampuses] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [degreeLevel, setDegreeLevel] = useState('');
  const [university, setUniversity] = useState('');
  const [campus, setCampus] = useState('');
  const [faculty, setFaculty] = useState('');
  const [duration, setDuration] = useState('');
  const [feeStatus, setFeeStatus] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const catParam = searchParams.get('category');
    const qParam = searchParams.get('q');
    if (catParam !== null) setCategory(catParam);
    if (qParam !== null) setSearch(qParam);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([api.getUniversities(), api.getCampuses(), api.getFaculties()])
      .then(([unis, camps, facs]) => {
        setUniversities(unis);
        setCampuses(camps);
        setFaculties(facs);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getCourses({
          search,
          category,
          degreeLevel,
          university,
          campus,
          faculty,
          duration,
          feeStatus
        })
        .then((data) => {
          setCategories(data.categories || []);
          setCourses(data.courses || []);
          setPage(1);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [search, category, degreeLevel, university, campus, faculty, duration, feeStatus]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setDegreeLevel('');
    setUniversity('');
    setCampus('');
    setFaculty('');
    setDuration('');
    setFeeStatus('');
    setSearchParams({});
  };

  const total = courses.length;
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const startIdx = (page - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, total);
  const pageItems = courses.slice(startIdx, endIdx);

  return (
    <div className="container page-container">
      <div className="page-intro">
        <h1 className="page-heading">Courses &amp; Academic Programs</h1>
        <p className="page-lead">
          Browse courses by field of study, degree level, and university — with duration and verified fee details where available
        </p>
      </div>

      <div className="category-pills-bar" role="tablist" aria-label="Academic categories">
        <button
          type="button"
          className={`cat-pill ${!category ? 'active' : ''}`}
          onClick={() => setCategory('')}
        >
          All 9 Categories
        </button>
        {categories.map((cat) => {
          const isActive =
            category.toLowerCase() === cat.name.toLowerCase() ||
            category.toLowerCase() === cat.id.toLowerCase();
          return (
            <button
              key={cat.id}
              type="button"
              className={`cat-pill ${isActive ? 'active' : ''}`}
              onClick={() => setCategory(cat.name)}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      <div className="filter-bar">
        <div className="filter-search">
          <svg className="filter-search-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="filter-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by name or subject (e.g. Computer Science, MBBS, Civil Engineering, BBA)"
          />
        </div>
        <div className="filter-controls">
          <select
            className="filter-select"
            value={degreeLevel}
            onChange={(e) => setDegreeLevel(e.target.value)}
            aria-label="Filter by degree level"
          >
            <option value="">All Degree Levels</option>
            <option value="Bachelor">Bachelor&apos;s Degree</option>
            <option value="Master">Master&apos;s Degree</option>
            <option value="PhD">PhD / Doctoral</option>
            <option value="MPhil">MPhil</option>
            <option value="Diploma">Diploma / Certificate</option>
          </select>

          <select
            className="filter-select"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            aria-label="Filter by offering university"
          >
            <option value="">All Universities ({universities.length})</option>
            {universities.map((u) => (
              <option key={u.slug} value={u.slug}>
                {u.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={campus}
            onChange={(e) => setCampus(e.target.value)}
            aria-label="Filter by offering campus"
          >
            <option value="">All Campuses ({campuses.length})</option>
            {campuses.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} ({c.province})
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={faculty}
            onChange={(e) => setFaculty(e.target.value)}
            aria-label="Filter by faculty"
          >
            <option value="">All Faculties ({faculties.length})</option>
            {faculties.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            aria-label="Filter by duration"
          >
            <option value="">All Durations</option>
            <option value="4 Years">4 Years (Bachelor)</option>
            <option value="5.5 Years">5.5 Years (MBBS / BAMS)</option>
            <option value="5 Years">5 Years (BA LLB)</option>
            <option value="3 Years">3 Years (LLB / MD / Diploma)</option>
            <option value="2 Years">2 Years (Master)</option>
          </select>

          <select
            className="filter-select"
            value={feeStatus}
            onChange={(e) => setFeeStatus(e.target.value)}
            aria-label="Filter by fee verification"
          >
            <option value="">All Fee Statuses</option>
            <option value="verified">Verified National Fee Schedule</option>
          </select>

          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </div>

      <div className="results-summary-bar">
        <span>
          {loading
            ? 'Loading courses'
            : total > 0
            ? `Showing ${startIdx + 1}–${endIdx} of ${total} academic course${total === 1 ? '' : 's'}${category ? ` in "${category}"` : ''}`
            : `No courses match your current filters${category ? ` in "${category}"` : ''}`}
        </span>

        {totalPages > 1 && !loading && (
          <div className="pagination-bar">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Previous
            </button>
            <span style={{ fontSize: '12px' }}>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="courses-list-grid">
        {loading ? (
          <div className="loading-box">Loading courses</div>
        ) : pageItems.length === 0 ? (
          <div className="empty-box">
            <p>
              <strong>No courses found matching your filters</strong>
            </p>
            <p style={{ marginTop: '6px' }}>
              Try clicking &quot;All 9 Categories&quot; or &quot;Reset filters&quot; to explore all 132 academic programs.
            </p>
          </div>
        ) : (
          pageItems.map((cr) => <CourseCard key={cr.slug} course={cr} />)
        )}
      </div>
    </div>
  );
}
