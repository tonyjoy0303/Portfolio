import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import React, { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import Home from './pages/Home';
import Skills from './pages/Skills';
import Projects from './pages/Projects';
import Experience from './pages/Experience';
import Education from './pages/Education';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Admin from './pages/Admin';
import { ResumeProvider } from './context/ResumeContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { AuthProvider } from './context/AuthContext';

function MainPortfolio() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const targetId = hash ? hash.substring(1) : pathname !== '/' ? pathname.replace(/^\//, '') : '';
    if (targetId) {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [pathname, hash]);

  return (
    <>
      <Home />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      <Contact />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <PortfolioProvider>
          <ResumeProvider>
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<MainPortfolio />} />
                  <Route path="/about" element={<MainPortfolio />} />
                  <Route path="/skills" element={<MainPortfolio />} />
                  <Route path="/projects" element={<MainPortfolio />} />
                  <Route path="/experience" element={<MainPortfolio />} />
                  <Route path="/education" element={<MainPortfolio />} />
                  <Route path="/contact" element={<MainPortfolio />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
              <BackToTop />
            </div>
          </ResumeProvider>
        </PortfolioProvider>
      </AuthProvider>
    </Router>
  );
}
