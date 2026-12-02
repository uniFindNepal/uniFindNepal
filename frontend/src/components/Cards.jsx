import { Link, useNavigate } from 'react-router-dom';
import { EntityPhoto, PhotoCredit, BookmarkButton } from './MediaWidgets';

export function UniversityCard({ university }) {
  const navigate = useNavigate();
  const routePath = `/universities/${university.slug}`;
  const isFederal = university.classification === 'Federal';
  const emailDisplay = university.emails && university.emails.length ? university.emails[0] : null;

  return (
    <article className="discovery-card">
      <div className="card-photo-wrap" onClick={() => navigate(routePath)}>
        <EntityPhoto type="university" imageKey={university.imageKey} altName={university.name} />
        <div className="card-photo-overlay-top">
          <span className={`badge ${isFederal ? 'badge-accent' : ''}`}>
            {university.classification} University
          </span>
          <BookmarkButton
            type="University"
            title={university.name}
            subtitle={`${university.headquarters} (${university.province})`}
            route={routePath}
          />
        </div>
      </div>

      <div className="card-content">
        <h3 className="card-heading" onClick={() => navigate(routePath)}>
          {university.name}
        </h3>
        <div className="card-meta-list">
          <span>
            <strong>Headquarters:</strong> {university.headquarters}
          </span>
          <span>
            <strong>Province:</strong> {university.province} Province
          </span>
          <span>
            <strong>Constituent Campuses:</strong> {Number(university.campusCount) || 0} campuses
          </span>
          {university.ranking?.nepalRank ? (
            <span>
              <strong>Nepal Rank:</strong> #{university.ranking.nepalRank} ({university.ranking.source})
            </span>
          ) : (
            <span>
              <strong>Nepal Rank:</strong> Not yet ranked
            </span>
          )}
          {emailDisplay && (
            <span>
              <strong>Contact:</strong> {emailDisplay}
            </span>
          )}
        </div>
        <PhotoCredit type="university" imageKey={university.imageKey} />
      </div>

      <div className="card-footer-actions">
        <Link to={routePath} className="btn btn-secondary btn-sm">
          Explore university
        </Link>
        {university.officialWebsite && (
          <a
            href={university.officialWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="link-arrow"
          >
            Official website
          </a>
        )}
      </div>
    </article>
  );
}

export function CampusCard({ campus }) {
  const navigate = useNavigate();
  const routePath = `/campuses/${campus.slug}`;

  return (
    <article className="discovery-card">
      <div className="card-photo-wrap" onClick={() => navigate(routePath)}>
        <EntityPhoto type="campus" imageKey={campus.imageKey} altName={campus.name} />
        <div className="card-photo-overlay-top">
          <span className="badge">{campus.province} Province</span>
          <BookmarkButton
            type="Campus"
            title={campus.name}
            subtitle={`${campus.universityName} · ${campus.location}`}
            route={routePath}
          />
        </div>
      </div>

      <div className="card-content">
        <h3 className="card-heading" onClick={() => navigate(routePath)}>
          {campus.name}
        </h3>
        <div className="card-meta-list">
          <span>
            <strong>University:</strong> {campus.universityName}
          </span>
          <span>
            <strong>Location:</strong> {campus.location}
          </span>
          {campus.facultiesSummary && (
            <span>
              <strong>Fields:</strong> {campus.facultiesSummary}
            </span>
          )}
        </div>
        <PhotoCredit type="campus" imageKey={campus.imageKey} />
      </div>

      <div className="card-footer-actions">
        <Link to={routePath} className="btn btn-secondary btn-sm">
          View campus &amp; programs
        </Link>
      </div>
    </article>
  );
}

export function CourseCard({ course }) {
  const routePath = `/courses/${course.slug}`;
  const isFeeVerified = course.feeInfo?.status === 'verified';
  const offeringUnis = course.offeringUniversities || [];

  return (
    <article className="course-card">
      <div className="course-card-header">
        <div>
          <div className="course-tags-row" style={{ marginBottom: '6px' }}>
            {(course.categories || []).map((cat) => (
              <span key={cat} className="badge badge-accent">
                {cat}
              </span>
            ))}
            {isFeeVerified && <span className="badge badge-positive">Verified Fee Info</span>}
          </div>
          <Link to={routePath} className="course-card-title">
            {course.name}
          </Link>
        </div>
        <BookmarkButton
          type="Course"
          title={course.name}
          subtitle={course.facultyName}
          route={routePath}
        />
      </div>

      <div className="card-meta-list">
        <span>
          <strong>Faculty / School:</strong> {course.facultyName}
        </span>
        {course.degreeLevels && (
          <span>
            <strong>Degree Levels:</strong> {course.degreeLevels.join(', ') || 'Bachelor / Master'}
          </span>
        )}
        <span>
          <strong>Duration:</strong> {course.duration || 'Standard duration'}
        </span>
        {course.offeringCampusCount !== undefined && (
          <span>
            <strong>Offered at:</strong> {course.offeringCampusCount} constituent campus
            {course.offeringCampusCount === 1 ? '' : 'es'}
            {offeringUnis.length > 0 && (
              <>
                {' '}
                ({offeringUnis.slice(0, 2).join(', ')}
                {offeringUnis.length > 2 ? ` +${offeringUnis.length - 2} more` : ''})
              </>
            )}
          </span>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 'auto',
          paddingTop: '8px',
          borderTop: '1px solid var(--border-hairline)'
        }}
      >
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {isFeeVerified
            ? `${course.feeInfo.tuitionDisplay.slice(0, 56)}...`
            : 'Fee varies by campus'}
        </span>
        <Link to={routePath} className="btn btn-secondary btn-sm">
          Explore course &amp; campuses
        </Link>
      </div>
    </article>
  );
}
