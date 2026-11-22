import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { CampusCard } from '../components/Cards';

const PAGE_SIZE = 18;

export default function CampusesPage() {
  const [campuses, setCampuses] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [university, setUniversity] = useState('');
  const [province, setProvince] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    Promise.all([api.getUniversities(), api.getProvinces()])
      .then(([unis, provs]) => {
        setUniversities(unis);
        setProvinces(provs);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getCampuses({ search, university, province })
        .then((rows) => {
          setCampuses(rows);
          setPage(1);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [search, university, province]);

  const total = campuses.length;
  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const startIdx = (page - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, total);
  const pageItems = campuses.slice(startIdx, endIdx);

  const resetFilters = () => {
    setSearch('');
    setUniversity('');
    setProvince('');
  };

  return (
    <div className="container page-container">
      <div className="page-intro">
        <h1 className="page-heading">Constituent Campuses Across Nepal</h1>
        <p className="page-lead">
          Find public campuses by location, province, or parent university and explore the programs they offer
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
            placeholder="Search by campus name or city/district (e.g. Pulchowk, Dharan, Bharatpur)"
          />
        </div>
        <div className="filter-controls">
          <select
            className="filter-select"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            aria-label="Filter by associated university"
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

          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </div>

      <div className="results-summary-bar">
        <span>
          {loading
            ? 'Loading campuses'
            : total > 0
            ? `Showing ${startIdx + 1}–${endIdx} of ${total} constituent campus${total === 1 ? '' : 'es'}`
            : 'No campuses match your current filters'}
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

      <div className="cards-grid-3">
        {loading ? (
          <div className="loading-box">Loading campuses</div>
        ) : pageItems.length === 0 ? (
          <div className="empty-box">
            <p>
              <strong>No campuses found matching your filters</strong>
            </p>
            <p style={{ marginTop: '6px' }}>
              Try resetting the university or province filter to explore all 136 campuses.
            </p>
          </div>
        ) : (
          pageItems.map((c) => <CampusCard key={c.slug} campus={c} />)
        )}
      </div>
    </div>
  );
}
