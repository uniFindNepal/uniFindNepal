import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { EntityPhoto, PhotoCredit, BookmarkButton } from '../components/MediaWidgets';
import { CampusCard } from '../components/Cards';

export default function UniversityDetailPage() {
  const { slug } = useParams();
  const [uni, setUni] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setUni(null);
    setError(false);
    api
      .getUniversityBySlug(slug)
      .then(setUni)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="container page-container">
        <div className="empty-box">
          University not found.{' '}
          <Link to="/universities" className="link-arrow">
            Browse all universities
          </Link>
        </div>
      </div>
    );
  }

  if (!uni) {
    return (
      <div className="container page-container">
        <div className="loading-box">Loading university details</div>
      </div>
    );
  }

  const routePath = `/universities/${uni.slug}`;

  return (
    <div className="container page-container">
      <div className="detail-back-bar">
        <Link to="/universities" className="btn btn-secondary btn-sm">
          ← Back to Universities
        </Link>
      </div>

      <article className="detail-hero-card">
        <div className="detail-hero-split">
          <div className="detail-hero-media">
            <EntityPhoto type="university" imageKey={uni.imageKey} altName={uni.name} />
          </div>
          <div className="detail-hero-info">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <span className="badge badge-accent">{uni.classification} University</span>
              <BookmarkButton
                type="University"
                title={uni.name}
                subtitle={`${uni.headquarters} (${uni.province})`}
                route={routePath}
              />
            </div>

            <h1 className="detail-title">{uni.name}</h1>

            <div className="detail-kv-grid">
              <div>
                <div className="detail-kv-label">Headquarters Location</div>
                <div className="detail-kv-val">{uni.headquarters}</div>
              </div>
              <div>
                <div className="detail-kv-label">Headquarters Province</div>
                <div className="detail-kv-val">
                  <Link to={`/provinces/${uni.provinceSlug}`} className="link-arrow">
                    {uni.province} Province
                  </Link>
                </div>
              </div>
              <div>
                <div className="detail-kv-label">Constituent Campuses</div>
                <div className="detail-kv-val">{uni.campuses ? uni.campuses.length : 0} Campuses</div>
              </div>
              <div>
                <div className="detail-kv-label">Education Quality Ranking</div>
                <div className="detail-kv-val">
                  {uni.ranking?.nepalRank
                    ? `#${uni.ranking.nepalRank} in Nepal${uni.ranking.globalBand ? ` · ${uni.ranking.globalBand}` : ''} (${uni.ranking.source})`
                    : 'Not yet indexed in national rankings'}
                </div>
              </div>
              <div>
                <div className="detail-kv-label">Official Website</div>
                <div className="detail-kv-val">
                  {uni.officialWebsite ? (
                    <a
                      href={uni.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-arrow"
                    >
                      {uni.officialWebsite}
                    </a>
                  ) : (
                    'Not listed'
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="detail-kv-label" style={{ marginBottom: '6px' }}>
                Official Contact Emails
              </div>
              <div className="course-tags-row">
                {uni.emails && uni.emails.length > 0 ? (
                  uni.emails.map((email) => (
                    <a key={email} href={`mailto:${email}`} className="badge badge-accent">
                      {email}
                    </a>
                  ))
                ) : (
                  <span>Contact the university admission office via their official website</span>
                )}
              </div>
            </div>

            <PhotoCredit type="university" imageKey={uni.imageKey} />
          </div>
        </div>
      </article>

      <section className="detail-block">
        <h2 className="detail-block-title">
          Associated Constituent Campuses ({uni.campuses ? uni.campuses.length : 0})
        </h2>
        {uni.campuses && uni.campuses.length > 0 ? (
          <div className="cards-grid-3">
            {uni.campuses.map((c) => (
              <CampusCard key={c.slug} campus={{ ...c, universityName: uni.name }} />
            ))}
          </div>
        ) : (
          <div className="empty-box">
            No constituent campuses listed in the directory for this university.
          </div>
        )}
      </section>

      <section className="detail-block">
        <h2 className="detail-block-title">
          Courses &amp; Programs Offered ({uni.courses ? uni.courses.length : 0})
        </h2>
        {uni.courses && uni.courses.length > 0 ? (
          <div className="courses-list-grid">
            {uni.courses.map((cr) => (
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
          <div className="empty-box">
            Explore individual campuses for specific academic program offerings.
          </div>
        )}
      </section>
    </div>
  );
}
