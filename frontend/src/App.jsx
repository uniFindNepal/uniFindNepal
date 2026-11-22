import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './hooks/useApp';
import { Header, Footer, SavedDrawer, ToastContainer } from './components/Layout';
import HomePage from './pages/HomePage';
import UniversitiesPage from './pages/UniversitiesPage';
import CampusesPage from './pages/CampusesPage';
import CoursesPage from './pages/CoursesPage';
import ProvincesPage from './pages/ProvincesPage';
import AboutPage from './pages/AboutPage';
import UniversityDetailPage from './pages/UniversityDetailPage';
import CampusDetailPage from './pages/CampusDetailPage';
import CourseDetailPage from './pages/CourseDetailPage';
import ProvinceDetailPage from './pages/ProvinceDetailPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Header />
        <main className="site-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/universities" element={<UniversitiesPage />} />
            <Route path="/universities/:slug" element={<UniversityDetailPage />} />
            <Route path="/campuses" element={<CampusesPage />} />
            <Route path="/campuses/:slug" element={<CampusDetailPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:slug" element={<CourseDetailPage />} />
            <Route path="/provinces" element={<ProvincesPage />} />
            <Route path="/provinces/:slug" element={<ProvinceDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <Footer />
        <SavedDrawer />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
