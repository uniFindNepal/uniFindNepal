import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../hooks/useApp";

export function Header() {
  const navigate = useNavigate();
  const { savedItems, setDrawerOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const searchInputRef = useRef(null);

  const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery("");
      setSearchResults(null);
    }
  }, [searchOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(() => {
      api
        .searchAll(q)
        .then(setSearchResults)
        .catch(() => {});
    }, 160);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const handleGoTo = (path) => {
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(path);
  };

  const totalHits = searchResults
    ? (searchResults.courses?.length || 0) +
      (searchResults.universities?.length || 0) +
      (searchResults.campuses?.length || 0) +
      (searchResults.provinces?.length || 0)
    : 0;

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link
            to="/"
            className="brand-link"
            onClick={() => setMobileOpen(false)}
          >
            <span className="brand-logo" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </span>
            <div className="brand-copy">
              <span className="brand-name">uniFind Nepal</span>
              <span className="brand-tagline">Find Your Future!</span>
            </div>
          </Link>

          <nav
            className={`main-nav ${mobileOpen ? "open" : ""}`}
            aria-label="Main navigation"
          >
            <NavLink
              to="/"
              end
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Home
            </NavLink>
            <NavLink
              to="/universities"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Universities
            </NavLink>
            <NavLink
              to="/campuses"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Campuses
            </NavLink>
            <NavLink
              to="/courses"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Courses &amp; Programs
            </NavLink>
            <NavLink
              to="/provinces"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              Provinces
            </NavLink>
            <NavLink
              to="/about"
              className={navClass}
              onClick={() => setMobileOpen(false)}
            >
              About
            </NavLink>
            <button
              type="button"
              className="nav-link nav-saved-btn"
              onClick={() => {
                setMobileOpen(false);
                setDrawerOpen(true);
              }}
              title="View your saved universities and courses (stored locally in your browser)"
            >
              <svg
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <span>Saved</span>
              <span className="saved-count">{savedItems.length}</span>
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="saved-btn"
              onClick={() => setSearchOpen(true)}
              title="Search universities, campuses, courses, and provinces"
              aria-label="Open search"
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>Search</span>
            </button>

            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Global Quick Search Modal */}
      {searchOpen && (
        <div
          className="search-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search uniFind Nepal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="search-modal-panel">
            <div className="search-modal-input-row">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: "var(--text-muted)", flexShrink: 0 }}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                className="search-modal-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    e.preventDefault();
                    handleGoTo(
                      `/courses?q=${encodeURIComponent(searchQuery.trim())}`,
                    );
                  }
                }}
                placeholder="Search universities, campuses, courses, or provinces (e.g. TU, Engineering, MBBS, Pokhara)"
                autoComplete="off"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="search-modal-results">
              {!searchQuery.trim() ? (
                <div className="search-modal-empty">
                  Type a university, campus, course name, or abbreviation like{" "}
                  <strong>TU</strong>, <strong>IOE</strong>, <strong>IT</strong>
                  , <strong>MBBS</strong>, or <strong>Bagmati</strong>.
                </div>
              ) : !searchResults ? (
                <div className="search-modal-empty">Searching...</div>
              ) : totalHits === 0 ? (
                <div className="search-modal-empty">
                  No matching results for &quot;{searchQuery.trim()}&quot;.
                </div>
              ) : (
                <>
                  {searchResults.courses?.length > 0 && (
                    <>
                      <div className="search-sec-label">
                        Courses &amp; Programs
                      </div>
                      {searchResults.courses.map((cr) => (
                        <button
                          key={cr.slug}
                          type="button"
                          className="search-hit-item"
                          onClick={() => handleGoTo(`/courses/${cr.slug}`)}
                        >
                          <div>
                            <div className="search-hit-title">{cr.name}</div>
                            <div className="search-hit-sub">
                              {cr.facultyName}
                            </div>
                          </div>
                          <span className="badge badge-accent">
                            {cr.categories?.[0] || "Course"}
                          </span>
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
                          onClick={() => handleGoTo(`/universities/${u.slug}`)}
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
                      <div className="search-sec-label">
                        Constituent Campuses
                      </div>
                      {searchResults.campuses.map((c) => (
                        <button
                          key={c.slug}
                          type="button"
                          className="search-hit-item"
                          onClick={() => handleGoTo(`/campuses/${c.slug}`)}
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
                          onClick={() => handleGoTo(`/provinces/${p.slug}`)}
                        >
                          <div className="search-hit-title">
                            {p.name} Province
                          </div>
                          <span className="badge">Province</span>
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <strong>uniFind Nepal</strong>
            <span>Find Your Future Here</span>
          </div>
          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/universities">Universities</Link>
            <Link to="/campuses">Campuses</Link>
            <Link to="/courses">Courses &amp; Programs</Link>
            <Link to="/provinces">Provinces</Link>
            <Link to="/about">About</Link>
          </div>
        </div>
        <div className="footer-legal">
          <p className="footer-copyright">
            © 2026 Aryal Sunil &amp; Bista Ujjwal. All Rights Reserved.
          </p>
          <p className="footer-project-note">
            Developed as an academic Database Design Project.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function SavedDrawer() {
  const { drawerOpen, setDrawerOpen, savedItems, removeSavedItem } = useApp();

  if (!drawerOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="savedDrawerTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title" id="savedDrawerTitle">
              Your Saved Shortlist
            </h2>
            <p className="drawer-subtitle">
              Saved locally in your browser for easy comparison
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close saved items"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {savedItems.length === 0 ? (
            <div className="empty-box">
              <p>
                <strong>No saved items yet</strong>
              </p>
              <p style={{ marginTop: "6px", fontSize: "13px" }}>
                Click the bookmark icon on any university, campus, or course
                card to build your personal comparison shortlist.
              </p>
            </div>
          ) : (
            savedItems.map((item) => (
              <div key={item.route} className="saved-item-card">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span
                    className="badge badge-accent"
                    style={{ marginBottom: "4px" }}
                  >
                    {item.type}
                  </span>
                  <div>
                    <Link
                      to={item.route}
                      className="card-heading"
                      style={{ fontSize: "14px" }}
                      onClick={() => setDrawerOpen(false)}
                    >
                      {item.title}
                    </Link>
                  </div>
                  <div
                    style={{ fontSize: "12px", color: "var(--text-secondary)" }}
                  >
                    {item.subtitle || ""}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => removeSavedItem(item.route)}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts } = useApp();
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.message}
        </div>
      ))}
    </div>
  );
}
