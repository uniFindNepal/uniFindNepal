import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { UniversityCard, CampusCard } from '../components/Cards';

export default function ProvinceDetailPage() {
  const { slug } = useParams();
  const [prov, setProv] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setProv(null);
    setError(false);
    api
      .getProvinceBySlug(slug)
      .then(setProv)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="container page-container">
        <div className="empty-box">
          Province not found.{' '}
          <Link to="/provinces" className="link-arrow">
            View all 7 provinces
          </Link>
        </div>
      </div>
    );
  }

  if (!prov) {
    return (
      <div className="container page-container">
        <div className="loading-box">Loading province details</div>
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="detail-back-bar">
        <Link to="/provinces" className="btn btn-secondary btn-sm">
          ← Back to All 7 Provinces
        </Link>
      </div>

      <div className="page-intro">
        <h1 className="page-heading">Higher Education in {prov.name} Province</h1>
        <p className="page-lead">
          {prov.universities.length} Headquartered Universit
          {prov.universities.length === 1 ? 'y' : 'ies'} and {prov.campuses.length} Constituent Campuses
        </p>
      </div>

      <section className="detail-block">
        <h2 className="detail-block-title">
          Universities Headquartered in {prov.name} ({prov.universities.length})
        </h2>
        {prov.universities.length > 0 ? (
          <div className="cards-grid-3">
            {prov.universities.map((u) => (
              <UniversityCard key={u.slug} university={{ ...u, province: prov.name }} />
            ))}
          </div>
        ) : (
          <div className="empty-box">
            No university headquarters located in {prov.name} Province.
          </div>
        )}
      </section>

      <section className="detail-block">
        <h2 className="detail-block-title">
          Constituent Campuses in {prov.name} ({prov.campuses.length})
        </h2>
        {prov.campuses.length > 0 ? (
          <div className="cards-grid-3">
            {prov.campuses.map((c) => (
              <CampusCard key={c.slug} campus={{ ...c, province: prov.name }} />
            ))}
          </div>
        ) : (
          <div className="empty-box">No constituent campuses listed in {prov.name} Province.</div>
        )}
      </section>
    </div>
  );
}
