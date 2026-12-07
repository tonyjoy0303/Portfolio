import { Terminal, Menu, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { useResume } from '../context/ResumeContext';
import { apiUrl } from '../utils/apiUrl';

export default function Navbar() {
  const { openResumeModal } = useResume();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('about');
  const [isVisible, setIsVisible] = useState(true);

  const navLinks = [
    { name: 'About', path: '#about' },
    { name: 'Skills', path: '#skills' },
    { name: 'Projects', path: '#projects' },
    { name: 'Experience', path: '#experience' },
    { name: 'Education', path: '#education' },
    { name: 'Contact', path: '#contact' },
  ];

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Active section detection
      const sections = navLinks.map(link => link.path.substring(1));
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) {
            setActiveSection(section);
            break;
          }
        }
      }

      // Hide when scrolling down, show when scrolling up
      if (currentScrollY <= 60) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY - lastScrollY > 8) {
        // Scrolling down
        if (!isOpen) {
          setIsVisible(false);
        }
      } else if (currentScrollY < lastScrollY && lastScrollY - currentScrollY > 8) {
        // Scrolling up
        setIsVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setIsOpen(false);
    
    const targetId = path.replace('#', '');
    if (location.pathname === '/admin') {
      navigate(`/${path}`);
      setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          const navHeight = 80;
          const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
          window.scrollTo({
            top: Math.max(0, elementPosition - navHeight),
            behavior: 'smooth',
          });
          setActiveSection(targetId);
        }
      }, 120);
      return;
    }

    const element = document.getElementById(targetId);
    
    if (element) {
      setTimeout(() => {
        const navHeight = 80;
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = Math.max(0, elementPosition - navHeight);

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });

        window.history.pushState(null, '', path);
        setActiveSection(targetId);
      }, 50);
    }
  };

  const resumeHref = apiUrl('/api/resume/pdf');

  return (
    <motion.nav 
      initial={{ y: 0 }}
      animate={{ y: isVisible ? 0 : -140 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 shadow-sm overflow-visible"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between overflow-visible">
        <a 
          href="#about" 
          onClick={(e) => handleNavLinkClick(e, '#about')}
          className="flex items-center gap-3 group"
        >
          <Terminal className="text-blue-600 group-hover:scale-110 transition-transform" size={24} />
          <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white font-display">Tony Joy</span>
        </a>
        
        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 font-display text-sm font-medium">
          {navLinks.map((link) => (
            <a
              key={link.path}
              href={link.path}
              onClick={(e) => handleNavLinkClick(e, link.path)}
              className={`transition-all duration-200 relative py-1 ${
                activeSection === link.path.substring(1)
                  ? 'text-blue-600 dark:text-blue-400 font-semibold' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              {link.name}
              {activeSection === link.path.substring(1) && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={openResumeModal}
            className="hidden sm:flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-display text-sm font-medium hover:bg-blue-700 transition-all active:scale-95 shadow-md shadow-blue-600/10 cursor-pointer"
          >
            <FileText size={16} />
            Resume
          </button>
          
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 overflow-hidden shadow-xl"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleNavLinkClick(e, link.path)}
                  className={`block px-4 py-3 rounded-xl font-display text-base font-medium transition-colors ${
                    activeSection === link.path.substring(1)
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-4 px-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    openResumeModal();
                  }}
                  className="flex items-center justify-center gap-2 w-full text-center bg-primary text-white px-6 py-3 rounded-xl font-display text-base font-medium shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <FileText size={18} />
                  View Resume
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
