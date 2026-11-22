import React from "react";

export default function AboutPage() {
  return (
    <div className="container page-container">
      <div className="page-intro">
        <h1 className="page-heading">About uniFind Nepal</h1>
        <p className="page-lead">Find Your Future!</p>
      </div>

      <div className="about-grid">
        <article className="info-card">
          <h2 className="info-card-title">Built for +2 Graduates in Nepal</h2>
          <p className="info-card-text">
            Choosing what and where to study after completing +2 (high school)
            is one of the most important decisions for students in Nepal. Often,
            information about universities, constituent campuses, offered degree
            programs, and durations is scattered across dozens of separate
            websites.
          </p>
          <p className="info-card-text">
            <strong>uniFind Nepal</strong> brings together verified information
            on Nepal&apos;s{" "}
            <strong>21 Federal and Provincial Universities</strong>,{" "}
            <strong>136 constituent campuses</strong> across all{" "}
            <strong>7 provinces</strong>, and{" "}
            <strong>132 academic courses</strong> in one calm, student-friendly
            exploration platform.
          </p>
        </article>

        <article className="info-card">
          <h2 className="info-card-title">How to Use uniFind Nepal</h2>
          <ul className="info-list">
            <li>
              <strong>Explore by Interest:</strong> Browse the 9 Academic
              Categories (IT / Computer Science, Engineering, Medical / Health,
              Management, Education, Agriculture, Science, Law, and Humanities /
              Social Sciences).
            </li>
            <li>
              <strong>Find Campuses Near You:</strong> Filter campuses by any of
              Nepal&apos;s 7 provinces or by parent university.
            </li>
            <li>
              <strong>Compare Programs &amp; Durations:</strong> View degree
              levels (Bachelor, Master, MPhil, PhD, Diploma), course durations,
              and verified national fee ceilings where published.
            </li>
            <li>
              <strong>Save Your Shortlist:</strong> Bookmark universities,
              campuses, and courses right in your browser to compare your
              options.
            </li>
          </ul>
        </article>

        <article className="info-card">
          <h2 className="info-card-title">
            Data Integrity &amp; Image Attribution
          </h2>
          <p className="info-card-text">
            Institutional records are served from a strictly read-only academic
            database covering Nepal&apos;s recognized Federal and Provincial
            universities.
          </p>
          <p className="info-card-text">
            University and campus photographs are authentic photographs sourced
            from <strong>Wikimedia Commons</strong> under Creative Commons
            licenses (CC BY-SA 3.0 / 4.0) with full photographer attribution and
            direct source links displayed on every photo card.
          </p>
        </article>
      </div>
    </div>
  );
}
