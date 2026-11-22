import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { UniversityCard, CampusCard } from '../components/Cards';

const POPULAR_CHIPS = [
  { label: 'IT & Computer Science', category: 'IT / Computer Science' },
  { label: 'Engineering', category: 'Engineering' },
  { label: 'Medical & Health', category: 'Medical / Health' },
  { label: 'BBA / BBS Management', category: 'Management' },
  { label: 'BA LLB / Law', category: 'Law' }
];

export default function HomePage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    api
      .getDashboard()
      .then((json) => setData(json))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSearchResults(null);
      setDropdownOpen(false);
      return;
    }
    const timer = setTimeout(() => {
      api
        .searchAll(q)
        .then((json) => {
          setSearchResults(json);
          setDropdownOpen(true);
        })
        .catch(() => {});
    }, 160);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleOutside(e) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const handleSearchSubmit = () => {
    const q = query.trim();
    setDropdownOpen(false);
    navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses');
  };

  const s = data?.stats || {};
  const totalHits = searchResults
    ? (searchResults.universities?.length || 0) +
      (searchResults.campuses?.length || 0) +
      (searchResults.courses?.length || 0) +
      (searchResults.provinces?.length || 0)
    : 0;

  return (
    <section>
      <div className="hero-section">
        <div className="hero-inner">
          <div className="hero-text-col">
            <div className="hero-eyebrow">Hey Dude, Just Completed +2, right?</div>
            <h1 className="hero-title">Then, Explore Universities, Campuses &amp; Courses in Nepal</h1>
            <p className="hero-subtitle">
              Discover universities, campuses, courses and academic opportunities across Nepal.
            </p>

            <div className="hero-search-box" ref={searchWrapRef}>
              <svg className="hero-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                className="hero-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchSubmit();
                  } else if (e.key === 'Escape') {
                    setDropdownOpen(false);
                  }
                }}
                placeholder="Search universities, campuses, courses, or provinces (e.g. Engineering, MBBS, Pokhara)"
                autoComplete="off"
              />
              <button type="button" className="btn btn-primary hero-search-btn" onClick={handleSearchSubmit}>
                Explore
              </button>

              {dropdownOpen && searchResults && (
                <div className="hero-search-dropdown" role="region" aria-label="Search suggestions">
                  {totalHits === 0 ? (
                    <div className="loading-box" style={{ padding: '16px' }}>
                      No matching universities, campuses, or courses for &quot;{query.trim()}&quot;
                    </div>
                  ) : (
                    <>
                      {searchResults.courses?.length > 0 && (
                        <>
                          <div className="search-sec-label">Courses &amp; Programs</div>
                          {searchResults.courses.map((cr) => (
                            <button
                              key={cr.slug}
                              type="button"
                              className="search-hit-item"
                              onClick={() => {
                                setDropdownOpen(false);
                                navigate(`/courses/${cr.slug}`);
                              }}
                            >
                              <div>
                                <div className="search-hit-title">{cr.name}</div>
                                <div className="search-hit-sub">{cr.facultyName}</div>
                              </div>
                              <span className="badge badge-accent">{cr.categories?.[0] || 'Course'}</span>
                            </button>
                          ))}
                        </>
                      )}

                      {searchResults.universities?.length > 0 && (
                        <>
                          <div className="search-sec-label">Universities</div>
                          {searchResults.universities.map((u) => (
                            <button
                              key={u.slug}
                              type="button"
                              className="search-hit-item"
                              onClick={() => {
                                setDropdownOpen(false);
                                navigate(`/universities/${u.slug}`);
                              }}
                            >
                              <div>
                                <div className="search-hit-title">{u.name}</div>
                                <div className="search-hit-sub">
                                  {u.headquarters} · {u.province} Province
                                </div>
                              </div>
                              <span className="badge">{u.classification}</span>
                            </button>
                          ))}
                        </>
                      )}

                      {searchResults.campuses?.length > 0 && (
                        <>
                          <div className="search-sec-label">Constituent Campuses</div>
                          {searchResults.campuses.map((c) => (
                            <button
                              key={c.slug}
                              type="button"
                              className="search-hit-item"
                              onClick={() => {
                                setDropdownOpen(false);
                                navigate(`/campuses/${c.slug}`);
                              }}
                            >
                              <div>
                                <div className="search-hit-title">{c.name}</div>
                                <div className="search-hit-sub">
                                  {c.universityName} · {c.location}
                                </div>
                              </div>
                              <span className="badge">{c.province}</span>
                            </button>
                          ))}
                        </>
                      )}

                      {searchResults.provinces?.length > 0 && (
                        <>
                          <div className="search-sec-label">Provinces</div>
                          {searchResults.provinces.map((p) => (
                            <button
                              key={p.slug}
                              type="button"
                              className="search-hit-item"
                              onClick={() => {
                                setDropdownOpen(false);
                                navigate(`/provinces/${p.slug}`);
                              }}
                            >
                              <div className="search-hit-title">{p.name} Province</div>
                              <span className="badge">Province</span>
                            </button>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="popular-chips">
              <span className="chips-label">Popular after +2:</span>
              {POPULAR_CHIPS.map((chip) => (
                <button
                  key={chip.category}
                  type="button"
                  className="chip-btn"
                  onClick={() => navigate(`/courses?category=${encodeURIComponent(chip.category)}`)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hero-visual-col">
            <div className="hero-photo-card">
              <div className="hero-photo-frame">
                <img
                  src="/images/universities/U01.jpg"
                  alt="Tribhuvan University Central Campus, Kirtipur"
                  className="hero-photo-img"
                />
              </div>
              <div className="hero-photo-caption">
                <div>
                  <strong>Tribhuvan University &amp; 20+ Universities Across Nepal</strong>
                  <span>Explore Federal &amp; Provincial Universities across all 7 Provinces</span>
                </div>
                <Link to="/universities" className="link-arrow">
                  Browse all
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="stats-banner" aria-label="Nepal higher education overview">
        <div className="container">
          <div className="stats-row">
            <div className="stat-item">
              <div className="stat-number">{s.totalUniversities ?? '--'}</div>
              <div className="stat-caption">Universities in Nepal</div>
              <div className="stat-sub">
                {s.federalUniversities ?? 15} Federal · {s.provincialUniversities ?? 6} Provincial
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{s.totalCampuses ?? '--'}</div>
              <div className="stat-caption">Constituent Campuses</div>
              <div className="stat-sub">Across major cities &amp; districts</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{s.totalCourses ?? '--'}</div>
              <div className="stat-caption">Courses &amp; Majors</div>
              <div className="stat-sub">Bachelor, Master &amp; PhD</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{s.totalFaculties ?? '--'}</div>
              <div className="stat-caption">Academic Faculties</div>
              <div className="stat-sub">Specialized schools &amp; institutes</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{s.totalProvinces ?? '--'}</div>
              <div className="stat-caption">Provinces Covered</div>
              <div className="stat-sub">From Koshi to Sudurpashchim</div>
            </div>
          </div>
        </div>
      </section>

      <section className="discovery-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Explore Academic Categories</h2>
              <p className="section-subtitle">
                Not sure which degree to choose after +2? Browse programs organized by field of study
              </p>
            </div>
            <Link to="/courses" className="btn btn-secondary">
              View all courses
            </Link>
          </div>
          <div className="categories-grid">
            {!data ? (
              <div className="loading-box">Loading academic categories</div>
            ) : (
              data.academicCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="category-card"
                  onClick={() => navigate(`/courses?category=${encodeURIComponent(cat.name)}`)}
                >
                  <div className="category-card-top">
                    <span className="category-card-name">{cat.name}</span>
                    <span className="category-card-count">{Number(cat.courseCount) || 0} courses</span>
                  </div>
                  <p className="category-card-desc">{cat.shortDesc}</p>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="discovery-section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Explore Universities in Nepal</h2>
              <p className="section-subtitle">
                Compare Federal and Provincial universities, headquarters locations, and constituent campus networks
              </p>
            </div>
            <Link to="/universities" className="btn btn-secondary">
              Browse all 21 universities
            </Link>
          </div>
          <div className="cards-grid-3">
            {!data ? (
              <div className="loading-box">Loading universities</div>
            ) : (
              data.featuredUniversities.map((u) => <UniversityCard key={u.slug} university={u} />)
            )}
          </div>
        </div>
      </section>

      <section className="discovery-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Constituent Campuses</h2>
              <p className="section-subtitle">
                Explore historic and leading public campuses offering undergraduate and graduate programs
              </p>
            </div>
            <Link to="/campuses" className="btn btn-secondary">
              Explore all 136 campuses
            </Link>
          </div>
          <div className="cards-grid-3">
            {!data ? (
              <div className="loading-box">Loading campuses</div>
            ) : (
              data.featuredCampuses.map((c) => <CampusCard key={c.slug} campus={c} />)
            )}
          </div>
        </div>
      </section>

      <section className="discovery-section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Browse by Province</h2>
              <p className="section-subtitle">
                Find universities and constituent campuses close to your home province
              </p>
            </div>
            <Link to="/provinces" className="btn btn-secondary">
              Compare all 7 provinces
            </Link>
          </div>
          <div className="provinces-home-grid">
            {!data ? (
              <div className="loading-box">Loading provinces</div>
            ) : (
              data.provinceBreakdown.map((p) => (
                <article
                  key={p.slug}
                  className="province-card"
                  onClick={() => navigate(`/provinces/${p.slug}`)}
                >
                  <div className="province-card-name">{p.name} Province</div>
                  <div className="province-card-stats">
                    <span>
                      <strong>{p.universityCount}</strong> Universities
                    </span>
                    <span>
                      <strong>{p.campusCount}</strong> Campuses
                    </span>
                  </div>
                  <span className="link-arrow">Explore {p.name}</span>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </section>
  );
}
