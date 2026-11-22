import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { BookmarkButton } from '../components/MediaWidgets';
import { CampusCard } from '../components/Cards';
import { useApp } from '../hooks/useApp';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const { showToast } = useApp();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setCourse(null);
    setError(false);
    api
      .getCourseBySlug(slug)
      .then(setCourse)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="container page-container">
        <div className="empty-box">
          Course not found.{' '}
          <Link to="/courses" className="link-arrow">
            Browse all courses
          </Link>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container page-container">
        <div className="loading-box">Loading course details</div>
      </div>
    );
  }

  const routePath = `/courses/${course.slug}`;
  const fee = course.feeInfo || {};
  const isFeeVerified = fee.status === 'verified';

  return (
    <div className="container page-container">
      <div
        className="detail-back-bar"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Link to="/courses" className="btn btn-secondary btn-sm">
          ← Back to Courses &amp; Programs
        </Link>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            showToast('Copied course link to clipboard');
          }}
        >
          Copy page link
        </button>
      </div>

      <article className="detail-hero-card" style={{ padding: '32px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '12px'
          }}
        >
          <div className="course-tags-row">
            {(course.categories || []).map((cat) => (
              <span key={cat} className="badge badge-accent">
                {cat}
              </span>
            ))}
          </div>
          <BookmarkButton
            type="Course"
            title={course.name}
            subtitle={course.facultyName}
            route={routePath}
          />
        </div>

        <h1 className="detail-title" style={{ marginBottom: '16px' }}>
          {course.name}
        </h1>

        <div className="detail-kv-grid" style={{ marginBottom: '20px' }}>
          <div>
            <div className="detail-kv-label">Academic Faculty / Discipline</div>
            <div className="detail-kv-val">{course.facultyName}</div>
          </div>
          <div>
            <div className="detail-kv-label">Program Duration</div>
            <div className="detail-kv-val">{course.duration}</div>
          </div>
          <div>
            <div className="detail-kv-label">Available Degree Levels</div>
            <div className="detail-kv-val">
              {course.degreeLevels && course.degreeLevels.length > 0
                ? course.degreeLevels.map((d) => `${d.level} (${d.duration})`).join(' • ')
                : 'Bachelor / Master'}
            </div>
          </div>
          <div>
            <div className="detail-kv-label">Offering Constituent Campuses</div>
            <div className="detail-kv-val">
              {course.offeringCampuses ? course.offeringCampuses.length : 0} Campuses in Nepal
            </div>
          </div>
        </div>

        {isFeeVerified ? (
          <div
            className="info-card"
            style={{ borderColor: 'rgba(21, 128, 61, 0.25)', backgroundColor: 'var(--bg-card)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <h3 className="info-card-title">Verified Tuition &amp; Fee Reference ({fee.currency})</h3>
              <span className="badge badge-positive">Verified · {fee.lastVerified}</span>
            </div>
            <p className="info-card-text">
              <strong>Tuition Structure:</strong> {fee.tuitionDisplay}
            </p>
            <p className="info-card-text">
              <strong>Scope:</strong> {fee.feeType}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              <strong>Source:</strong> {fee.source} (Last verified: {fee.lastVerified})
            </p>
          </div>
        ) : (
          <div className="info-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <h3 className="info-card-title">Tuition &amp; Fee Information</h3>
              <span className="badge">Unverified / Institution-Specific</span>
            </div>
            <p className="info-card-text">
              <strong>Status:</strong> {fee.tuitionDisplay}
            </p>
            <p className="info-card-text">{fee.feeType}</p>
          </div>
        )}
      </article>

      <section className="detail-block">
        <h2 className="detail-block-title">
          Universities &amp; Constituent Campuses Offering {course.name} (
          {course.offeringCampuses ? course.offeringCampuses.length : 0})
        </h2>
        {course.offeringCampuses && course.offeringCampuses.length > 0 ? (
          <div className="cards-grid-3">
            {course.offeringCampuses.map((c) => (
              <CampusCard key={c.slug} campus={c} />
            ))}
          </div>
        ) : (
          <div className="empty-box">No campuses currently linked to this faculty.</div>
        )}
      </section>

      {course.relatedCourses && course.relatedCourses.length > 0 && (
        <section className="detail-block">
          <h2 className="detail-block-title">Other Courses in {course.facultyName}</h2>
          <div className="course-tags-row">
            {course.relatedCourses.map((rc) => (
              <Link key={rc.slug} to={`/courses/${rc.slug}`} className="btn btn-secondary btn-sm">
                {rc.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
