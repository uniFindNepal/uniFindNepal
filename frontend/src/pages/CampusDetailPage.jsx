import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { EntityPhoto, PhotoCredit, BookmarkButton } from '../components/MediaWidgets';

export default function CampusDetailPage() {
  const { slug } = useParams();
  const [campus, setCampus] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setCampus(null);
    setError(false);
    api
      .getCampusBySlug(slug)
      .then(setCampus)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="container page-container">
        <div className="empty-box">
          Campus not found.{' '}
          <Link to="/campuses" className="link-arrow">
            Explore all campuses
          </Link>
        </div>
      </div>
    );
  }

  if (!campus) {
    return (
      <div className="container page-container">
        <div className="loading-box">Loading campus details</div>
      </div>
    );
  }

  const routePath = `/campuses/${campus.slug}`;

  return (
    <div className="container page-container">
      <div className="detail-back-bar">
        <Link to="/campuses" className="btn btn-secondary btn-sm">
          ← Back to Campuses
        </Link>
      </div>

      <article className="detail-hero-card">
        <div className="detail-hero-split">
          <div className="detail-hero-media">
            <EntityPhoto type="campus" imageKey={campus.imageKey} altName={campus.name} />
          </div>
          <div className="detail-hero-info">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <span className="badge">{campus.province} Province</span>
              <BookmarkButton
                type="Campus"
                title={campus.name}
                subtitle={`${campus.university.name} · ${campus.location}`}
                route={routePath}
              />
            </div>

            <h1 className="detail-title">{campus.name}</h1>

            <div className="detail-kv-grid">
              <div>
                <div className="detail-kv-label">Campus Location</div>
                <div className="detail-kv-val">{campus.location}</div>
              </div>
              <div>
                <div className="detail-kv-label">Province</div>
                <div className="detail-kv-val">
                  <Link to={`/provinces/${campus.provinceSlug}`} className="link-arrow">
                    {campus.province} Province
                  </Link>
                </div>
              </div>
              <div>
                <div className="detail-kv-label">Associated University</div>
                <div className="detail-kv-val">
                  <Link to={`/universities/${campus.university.slug}`} className="link-arrow">
                    {campus.university.name} ({campus.university.classification})
                  </Link>
                </div>
              </div>
              <div>
                <div className="detail-kv-label">Academic Faculties</div>
                <div className="detail-kv-val">
                  {campus.faculties.map((f) => f.name).join(', ') || 'General'}
                </div>
              </div>
            </div>

            <div>
              <div className="detail-kv-label" style={{ marginBottom: '6px' }}>
                Available Degree Levels &amp; Durations
              </div>
              <div className="course-tags-row">
                {campus.degreeLevels && campus.degreeLevels.length > 0 ? (
                  campus.degreeLevels.map((d, idx) => (
                    <span key={`${d.level}-${idx}`} className="badge badge-accent">
                      {d.level}
                      {d.duration ? ` · ${d.duration}` : ''}
                    </span>
                  ))
                ) : (
                  <span>Degree levels vary by department</span>
                )}
              </div>
            </div>

            <PhotoCredit type="campus" imageKey={campus.imageKey} />
          </div>
        </div>
      </article>

      <section className="detail-block">
        <h2 className="detail-block-title">
          Courses &amp; Majors Offered at {campus.name} ({campus.courses ? campus.courses.length : 0})
        </h2>
        {campus.courses && campus.courses.length > 0 ? (
          <div className="courses-list-grid">
            {campus.courses.map((cr) => (
              <article key={cr.slug} className="course-card">
                <div className="course-card-header">
                  <Link to={`/courses/${cr.slug}`} className="course-card-title">
                    {cr.name}
                  </Link>
                  <span className="badge">{cr.duration || 'Standard duration'}</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Faculty: {cr.facultyName}
                </div>
                <div className="course-tags-row">
                  {(cr.categories || []).map((cat) => (
                    <span key={cat} className="badge badge-accent">
                      {cat}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-box">No specific course breakdown recorded for this campus.</div>
        )}
      </section>
    </div>
  );
}
