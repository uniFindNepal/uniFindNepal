import { useState, useEffect } from 'react';
import { api } from '../api';
import { UniversityCard } from '../components/Cards';

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [classification, setClassification] = useState('');
  const [province, setProvince] = useState('');
  const [sort, setSort] = useState('name');

  useEffect(() => {
    api.getProvinces().then(setProvinces).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getUniversities({ search, classification, province, sort })
        .then((rows) => {
          setUniversities(rows);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [search, classification, province, sort]);

  const resetFilters = () => {
    setSearch('');
    setClassification('');
    setProvince('');
    setSort('name');
  };

  return (
    <div className="container page-container">
      <div className="page-intro">
        <h1 className="page-heading">Universities in Nepal</h1>
        <p className="page-lead">
          Explore all Federal and Provincial universities, their headquarters, official websites, and constituent campuses
        </p>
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
            placeholder="Search by university name or city (e.g. Kathmandu, Pokhara, TU)"
          />
        </div>
        <div className="filter-controls">
          <select
            className="filter-select"
            value={classification}
            onChange={(e) => setClassification(e.target.value)}
            aria-label="Filter by university classification"
          >
            <option value="">All types (Federal &amp; Provincial)</option>
            <option value="Federal">Federal Universities</option>
            <option value="Provincial">Provincial Universities</option>
          </select>

          <select
            className="filter-select"
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            aria-label="Filter by province"
          >
            <option value="">All 7 Provinces</option>
            {provinces.map((p) => (
              <option key={p.slug} value={p.name}>
                {p.name} Province
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort universities"
          >
            <option value="name">Sort: Alphabetical (A–Z)</option>
            <option value="rank-asc">Sort: Highest Ranked (Nepal)</option>
            <option value="campuses-desc">Sort: Most Campuses</option>
          </select>

          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </div>

      <div className="results-summary-bar">
        <span>
          {loading
            ? 'Loading universities'
            : `Showing ${universities.length} universit${universities.length === 1 ? 'y' : 'ies'} in Nepal`}
        </span>
      </div>

      <div className="cards-grid-3">
        {loading ? (
          <div className="loading-box">Loading universities</div>
        ) : universities.length === 0 ? (
          <div className="empty-box">
            <p>
              <strong>No universities match your search filters</strong>
            </p>
            <p style={{ marginTop: '6px' }}>
              Try clearing the province or classification filter to see all 21 universities.
            </p>
          </div>
        ) : (
          universities.map((u) => <UniversityCard key={u.slug} university={u} />)
        )}
      </div>
    </div>
  );
}
