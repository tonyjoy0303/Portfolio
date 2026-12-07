import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Award,
  Calendar,
  GraduationCap,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  Library,
  Layers,
  ArrowRight,
  BookMarked,
  ScrollText,
} from 'lucide-react';

export interface EducationPage {
  id: string;
  volume: string;
  chapterNumber: string;
  degree: string;
  degreeShort: string;
  field: string;
  institution: string;
  location: string;
  affiliation?: string;
  duration: string;
  status: 'In Progress' | 'Completed';
  grade: string;
  gradeLabel: string;
  crestIcon: string;
  colorTheme: {
    accent: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    ribbon: string;
  };
  overview: string;
  coreDomains: string[];
  coursework: {
    category: string;
    courses: string[];
  }[];
  highlights: string[];
  skills: string[];
}

export const EDUCATION_PAGES: EducationPage[] = [
  {
    id: 'mca',
    volume: 'VOLUME I',
    chapterNumber: '01',
    degree: 'Master of Computer Applications',
    degreeShort: 'MCA',
    field: 'Artificial Intelligence & Machine Learning',
    institution: 'Amal Jyothi College of Engineering (Autonomous)',
    location: 'Kanjirappally, Kerala, India',
    affiliation: 'APJ Abdul Kalam Technological University (KTU)',
    duration: '28/08/2024 - 03/03/2026',
    status: 'In Progress',
    grade: '8.01',
    gradeLabel: 'Current CGPA',
    crestIcon: '🎓',
    colorTheme: {
      accent: 'from-blue-600 to-indigo-600',
      border: 'border-blue-500/30',
      badgeBg: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
      badgeText: 'text-blue-600 dark:text-blue-400',
      ribbon: 'bg-blue-600',
    },
    overview:
      'Advanced postgraduate curriculum concentrating on Machine Learning algorithms, Deep Neural Architectures, intelligent systems, high-performance computing, and enterprise software engineering.',
    coreDomains: [
      'Machine Learning Systems',
      'Artificial Intelligence',
      'Deep Learning & NLP',
      'Advanced Data Structures',
      'Probability & Statistics',
      'Autonomous Systems',
    ],
    coursework: [
      {
        category: 'Core AI & Mathematics',
        courses: [
          'Machine Learning Algorithms',
          'Artificial Intelligence Systems',
          'Probability & Mathematical Statistics',
          'Deep Learning Foundations',
        ],
      },
      {
        category: 'Software & Infrastructure',
        courses: [
          'Advanced Data Structures & Algorithms',
          'Enterprise Cloud Architecture',
          'Modern Python & Full-Stack Systems',
          'Database Design & Query Optimization',
        ],
      },
    ],
    highlights: [
      'Specialized in the AI / Machine Learning academic track with sub-specialization in computer vision & intelligent workflows.',
      'Maintained consistent 8.01 CGPA across rigorous theoretical and laboratory evaluations.',
      'Active research focus in scalable inference pipelines and distributed backend services.',
    ],
    skills: [
      'Python',
      'PyTorch',
      'Machine Learning',
      'Deep Learning',
      'Algorithms',
      'Statistics',
      'FastAPI',
      'PostgreSQL',
    ],
  },
  {
    id: 'bca',
    volume: 'VOLUME II',
    chapterNumber: '02',
    degree: 'Bachelor of Computer Applications',
    degreeShort: 'BCA',
    field: 'Computer Science & Software Development',
    institution: 'Mar Augusthinose College',
    location: 'Ramapuram, Kerala, India',
    affiliation: 'Mahatma Gandhi University, Kottayam',
    duration: '01/06/2020 - 31/03/2023',
    status: 'Completed',
    grade: '7.27',
    gradeLabel: 'Final CGPA',
    crestIcon: '🏛️',
    colorTheme: {
      accent: 'from-emerald-600 to-teal-600',
      border: 'border-emerald-500/30',
      badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      badgeText: 'text-emerald-600 dark:text-emerald-400',
      ribbon: 'bg-emerald-600',
    },
    overview:
      'Comprehensive three-year undergraduate program establishing foundational depth in computing theory, programming paradigms, relational database systems, and software engineering methodologies.',
    coreDomains: [
      'Object-Oriented Programming',
      'Relational Database Systems',
      'Operating Systems & Architecture',
      'Discrete Mathematics & Logic',
      'Web Technologies',
      'Software Engineering Principles',
    ],
    coursework: [
      {
        category: 'Programming & Logic',
        courses: [
          'Object-Oriented Programming with C++ & Java',
          'Data Structures & Implementation',
          'Discrete Mathematics & Linear Logic',
          'Python Programming Foundations',
        ],
      },
      {
        category: 'Systems & Data Engineering',
        courses: [
          'Relational Database Management Systems (SQL)',
          'Operating Systems & Shell Scripting',
          'Computer Networks & Protocols',
          'Web Technologies & Client-Side Design',
        ],
      },
    ],
    highlights: [
      'Solidified computer science core fundamentals across low-level and high-level programming languages.',
      'Developed real-world academic projects including database-driven management solutions.',
      'Graduated with First Class distinction and recognized for consistent academic commitment.',
    ],
    skills: [
      'C++',
      'Java',
      'Python',
      'SQL',
      'Data Structures',
      'Operating Systems',
      'Web Basics',
      'Networking',
    ],
  },
];

interface EducationBookProps {
  className?: string;
}

export default function EducationBook({ className = '' }: EducationBookProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [flipDirection, setFlipDirection] = useState<'forward' | 'backward'>('forward');

  const totalPages = EDUCATION_PAGES.length;

  // ─── Scroll-driven Page Flipping Tracking ───
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const container = containerRef.current;
          if (!container) {
            ticking = false;
            return;
          }

          const rect = container.getBoundingClientRect();
          const windowHeight = window.innerHeight;

          // Track height extends across viewport for sticky scrollytelling
          const totalDistance = rect.height - windowHeight;
          if (totalDistance > 0) {
            const currentScrolled = -rect.top;
            const progress = Math.max(0, Math.min(1, currentScrolled / totalDistance));
            setScrollProgress(progress);

            // Calculate active page based on scroll progress
            // 0 -> 0.48: Page 0 (MCA)
            // 0.52 -> 1.0: Page 1 (BCA)
            const targetPage = progress >= 0.5 ? 1 : 0;
            if (targetPage !== currentPageIndex && !isFlipping) {
              setFlipDirection(targetPage > currentPageIndex ? 'forward' : 'backward');
              setCurrentPageIndex(targetPage);
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPageIndex, isFlipping]);

  // Turn to specific page manually (via bookmark tab or next/prev buttons)
  const turnToPage = (index: number) => {
    if (index === currentPageIndex || index < 0 || index >= totalPages) return;
    setFlipDirection(index > currentPageIndex ? 'forward' : 'backward');
    setIsFlipping(true);
    setCurrentPageIndex(index);

    // If user clicked while inside the track, smooth scroll to match page position
    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const totalDistance = rect.height - windowHeight;
      if (totalDistance > 0) {
        const targetScrollY =
          window.scrollY + rect.top + (index / (totalPages - 1)) * totalDistance;
        window.scrollTo({
          top: targetScrollY,
          behavior: 'smooth',
        });
      }
    }

    setTimeout(() => {
      setIsFlipping(false);
    }, 600);
  };

  const currentPage = EDUCATION_PAGES[currentPageIndex];
  const isFirstPage = currentPageIndex === 0;
  const isLastPage = currentPageIndex === totalPages - 1;

  // Keyboard navigation support (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
      if (!isVisible) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (currentPageIndex < totalPages - 1) {
          turnToPage(currentPageIndex + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (currentPageIndex > 0) {
          turnToPage(currentPageIndex - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPageIndex, totalPages]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full min-h-[200vh] ${className}`}
      id="academic-book-experience"
    >
      {/* ─── Sticky Window: Keeps the open folio pinned to view while scrolling turns the pages ─── */}
      <div className="sticky top-20 sm:top-24 w-full h-[calc(100vh-100px)] min-h-[640px] max-h-[820px] flex flex-col justify-center items-center py-2 sm:py-4">
        {/* Folio Control Bar & Ribbon Tabs */}
        <div className="w-full max-w-5xl px-3 sm:px-6 mb-3 flex flex-wrap items-center justify-between gap-3 z-30 select-none">
          {/* Left: Book volume indicator */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 text-white dark:bg-blue-500/20 dark:text-blue-300 dark:border dark:border-blue-500/30 text-xs font-mono font-semibold shadow-sm">
              <BookOpen size={14} className="text-blue-400" />
              <span>ACADEMIC CHRONICLE</span>
            </div>
            <span className="hidden sm:inline-block text-xs font-mono text-slate-500 dark:text-slate-400">
              // Vol. {currentPage.chapterNumber} of {totalPages}
            </span>
          </div>

          {/* Middle: Bookmark Leather Tabs (Click to Flip) */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-300/80 dark:border-slate-700/80 backdrop-blur-md shadow-xs">
            {EDUCATION_PAGES.map((page, idx) => {
              const isActive = currentPageIndex === idx;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => turnToPage(idx)}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-mono transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-850'
                  }`}
                  title={`Turn to ${page.degreeShort}`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isActive ? 'bg-blue-600 dark:bg-blue-400 animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  <span>
                    {page.chapterNumber} // {page.degreeShort}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Manual Turn Buttons & Scroll Prompter */}
          <div className="flex items-center gap-2">
            <span className="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 mr-2">
              <ScrollText size={13} className="text-blue-500" />
              <span>Scroll down to turn page</span>
            </span>

            <div className="flex items-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 shadow-xs">
              <button
                type="button"
                onClick={() => turnToPage(currentPageIndex - 1)}
                disabled={isFirstPage}
                className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title="Previous Page (ArrowLeft)"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-2 font-mono text-xs font-bold text-slate-700 dark:text-slate-300 select-none">
                {currentPageIndex + 1} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => turnToPage(currentPageIndex + 1)}
                disabled={isLastPage}
                className="p-1.5 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                title="Next Page (ArrowRight)"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* ─── THE 3D OPEN BOOK CONTAINER ─── */}
        <div className="relative w-full max-w-5xl flex-1 px-3 sm:px-6 flex items-center justify-center [perspective:2200px]">
          {/* Hardcover Casing / Outer Book Binder Shadow */}
          <div className="relative w-full h-full max-h-[660px] rounded-3xl p-2 sm:p-3.5 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 dark:from-slate-950 dark:via-[#090b10] dark:to-black shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border border-slate-700/60 dark:border-slate-800/80 flex flex-col justify-center">
            {/* Hardcover Metallic Corner Protectors */}
            <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-amber-400/40 rounded-tl-xl pointer-events-none" />
            <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-amber-400/40 rounded-tr-xl pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-amber-400/40 rounded-bl-xl pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-amber-400/40 rounded-br-xl pointer-events-none" />

            {/* Bookmark Silk Ribbon draping out of the top/bottom */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
              <div className="w-6 h-8 bg-gradient-to-b from-blue-700 to-blue-600 rounded-t-sm shadow-md flex items-end justify-center pb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-xs" />
              </div>
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
              <div className="w-6 h-10 bg-gradient-to-b from-blue-600 to-blue-700 shadow-md [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]" />
            </div>

            {/* ─── Two-Page Open Book Spread ─── */}
            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[#faf8f5] dark:bg-[#12141c] text-slate-900 dark:text-slate-100 shadow-inner flex flex-col md:flex-row border border-amber-900/10 dark:border-white/5">
              {/* Paper Fiber Texture Overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20 [background-image:radial-gradient(#94a3b8_0.75px,transparent_0.75px)] [background-size:16px_16px]" />

              {/* Book Spine Center Crease & Realistic Page Gradient Shadow */}
              <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-12 z-20 pointer-events-none bg-gradient-to-r from-transparent via-black/15 to-transparent dark:via-black/45" />
              <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] z-20 pointer-events-none bg-slate-300/80 dark:bg-slate-700/80 shadow-[0_0_8px_rgba(0,0,0,0.2)]" />

              {/* ─── Animated Flipping Content Engine ─── */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage.id}
                  initial={{
                    opacity: 0,
                    scale: 0.99,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.99,
                  }}
                  transition={{
                    duration: 0.48,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative z-10 w-full h-full flex flex-col md:flex-row overflow-y-auto md:overflow-hidden select-text book-page-leaf [perspective:1800px]"
                >
                  {/* Dynamic Page Turn Sweep Sheen (Subtle Paper Light Reflex) */}
                  <motion.div
                    initial={{ opacity: 0.28, x: flipDirection === 'forward' ? '-30%' : '30%' }}
                    animate={{ opacity: 0, x: flipDirection === 'forward' ? '120%' : '-120%' }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="absolute inset-0 pointer-events-none z-30 bg-gradient-to-r from-transparent via-white/40 dark:via-white/5 to-transparent"
                  />

                  {/* ──────────────── LEFT FOLIO PAGE ──────────────── */}
                  <motion.div
                    initial={{
                      opacity: 0,
                      x: flipDirection === 'forward' ? -24 : 24,
                      rotateY: flipDirection === 'forward' ? 12 : -12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      rotateY: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: flipDirection === 'forward' ? -18 : 18,
                      rotateY: flipDirection === 'forward' ? -10 : 10,
                    }}
                    transition={{
                      duration: 0.45,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: 'right center' }}
                    className="w-full md:w-1/2 p-5 sm:p-7 lg:p-9 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-slate-800/80 relative group"
                  >
                    {/* Dog-ear corner fold on bottom left (turn back) */}
                    {!isFirstPage && (
                      <button
                        type="button"
                        onClick={() => turnToPage(currentPageIndex - 1)}
                        className="hidden md:flex absolute bottom-0 left-0 w-10 h-10 items-end justify-start p-1.5 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group/corner z-20"
                        title="Click to turn to previous page"
                      >
                        <div className="w-6 h-6 bg-slate-300 dark:bg-slate-700 rounded-br-lg shadow-md [clip-path:polygon(0_100%,100%_100%,0_0)] group-hover/corner:scale-125 transition-transform" />
                      </button>
                    )}

                    {/* Left Header / Page Number & Seal */}
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-4 sm:mb-6 border-b border-slate-200/80 dark:border-slate-800/80">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{currentPage.crestIcon}</span>
                          <span className="font-mono text-xs font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase">
                            FOLIO {currentPage.chapterNumber} • {currentPage.volume}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {currentPage.status}
                        </span>
                      </div>

                      {/* Degree Name & Specialization */}
                      <div className="space-y-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300 text-xs font-mono font-semibold">
                          <GraduationCap size={13} />
                          <span>{currentPage.field}</span>
                        </div>

                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                          {currentPage.degree}
                        </h2>

                        <p className="font-sans text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-300">
                          {currentPage.institution}
                        </p>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {currentPage.location} {currentPage.affiliation ? `• ${currentPage.affiliation}` : ''}
                        </p>
                      </div>

                      {/* Executive Summary */}
                      <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed line-clamp-4">
                        {currentPage.overview}
                      </p>
                    </div>

                    {/* Left Footer: CGPA Seal & Duration Badge */}
                    <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700 shadow-xs">
                          <Award size={20} />
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                            {currentPage.gradeLabel}
                          </span>
                          <span className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                            {currentPage.grade}
                            <span className="text-xs text-slate-400 font-normal"> / 10.0</span>
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                          <Calendar size={12} />
                          <span>Timeline</span>
                        </span>
                        <p className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {currentPage.duration}
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* ──────────────── RIGHT FOLIO PAGE ──────────────── */}
                  <motion.div
                    initial={{
                      opacity: 0,
                      x: flipDirection === 'forward' ? 26 : -26,
                      rotateY: flipDirection === 'forward' ? -14 : 14,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      rotateY: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: flipDirection === 'forward' ? 18 : -18,
                      rotateY: flipDirection === 'forward' ? 10 : -10,
                    }}
                    transition={{
                      duration: 0.48,
                      delay: 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: 'left center' }}
                    className="w-full md:w-1/2 p-5 sm:p-7 lg:p-9 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/30 relative group"
                  >
                    {/* Dog-ear corner fold on bottom right (turn next) */}
                    {!isLastPage && (
                      <button
                        type="button"
                        onClick={() => turnToPage(currentPageIndex + 1)}
                        className="hidden md:flex absolute bottom-0 right-0 w-10 h-10 items-end justify-end p-1.5 opacity-40 hover:opacity-100 transition-opacity cursor-pointer group/corner z-20"
                        title="Click to turn to next page"
                      >
                        <div className="w-6 h-6 bg-slate-300 dark:bg-slate-700 rounded-bl-lg shadow-md [clip-path:polygon(0_100%,100%_100%,100%_0)] group-hover/corner:scale-125 transition-transform" />
                      </button>
                    )}

                    <div>
                      {/* Right Header / Key Coursework Title */}
                      <div className="flex items-center justify-between pb-3 mb-4 sm:mb-6 border-b border-slate-200/80 dark:border-slate-800/80">
                        <div className="flex items-center gap-2">
                          <Library size={16} className="text-blue-500" />
                          <h3 className="font-mono text-xs font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase">
                            CURRICULUM & CORE SYLLABUS
                          </h3>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">
                          Page {currentPageIndex * 2 + 2}
                        </span>
                      </div>

                      {/* Coursework Sections */}
                      <div className="space-y-4">
                        {currentPage.coursework.map((group, idx) => (
                          <div key={idx} className="space-y-2">
                            <span className="block font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                              // {group.category}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {group.courses.map((course, cIdx) => (
                                <div
                                  key={cIdx}
                                  className="flex items-start gap-2 p-2 rounded-xl bg-white dark:bg-slate-850 border border-slate-200/90 dark:border-slate-800 shadow-2xs"
                                >
                                  <CheckCircle2
                                    size={13}
                                    className="text-emerald-500 shrink-0 mt-0.5"
                                  />
                                  <span className="font-sans text-xs font-medium text-slate-800 dark:text-slate-200 leading-tight">
                                    {course}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Key Academic Pillars & Highlights */}
                      <div className="mt-5 space-y-2">
                        <span className="block font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          // Academic Achievements
                        </span>
                        <ul className="space-y-1.5">
                          {currentPage.highlights.map((item, hIdx) => (
                            <li
                              key={hIdx}
                              className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Right Footer: Key Technology & Methodologies Stack */}
                    <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
                      <span className="block font-mono text-[10px] text-slate-400 uppercase tracking-wider mb-2">
                        Technical Competencies Acquired
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {currentPage.skills.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2.5 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-mono"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ─── Bottom Navigation & Scrollytelling Guide ─── */}
        <div className="mt-4 flex items-center justify-between w-full max-w-5xl px-4 sm:px-6 text-xs font-mono text-slate-500 dark:text-slate-400 select-none">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
            <span>Interactive Academic Ledger</span>
          </div>

          <div className="flex items-center gap-3">
            <span>Scroll Progress:</span>
            <div className="w-24 sm:w-32 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-400 transition-all duration-150"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {Math.round(scrollProgress * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
