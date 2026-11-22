import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function ProvincesPage() {
  const navigate = useNavigate();
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getProvinces()
      .then((rows) => {
        setProvinces(rows);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="container page-container">
      <div className="page-intro">
        <h1 className="page-heading">Explore Higher Education by Province</h1>
        <p className="page-lead">
          Discover university headquarters and constituent campuses across all seven provinces of Nepal
        </p>
      </div>

      <div className="provinces-directory-grid">
        {loading ? (
          <div className="loading-box">Loading provinces</div>
        ) : (
          provinces.map((p) => (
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
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Explore all university headquarters and constituent campuses located in {p.name} Province.
              </p>
              <span className="link-arrow" style={{ marginTop: 'auto' }}>
                View {p.name} institutions →
              </span>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
