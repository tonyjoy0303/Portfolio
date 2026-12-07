import { ArrowRight, Verified, CloudOff, Download, Award, GraduationCap, Briefcase, FolderGit2, Sparkles, FileText } from 'lucide-react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import EvaRobot3D, { EvaRobot3DHandle } from '../components/EvaRobot3D';
import { useResume } from '../context/ResumeContext';
import { usePortfolio } from '../context/PortfolioContext';
import { downloadResume } from '../utils/resumeData';
import { apiUrl } from '../utils/apiUrl';

/* ─── Typing animation hook ─── */
function useTypingEffect(words: string[], typingSpeed = 80, deletingSpeed = 50, pauseMs = 1800) {
  const [display, setDisplay] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx];

    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), pauseMs);
        } else {
          setCharIdx(charIdx + 1);
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        if (charIdx - 1 === 0) {
          setDeleting(false);
          setCharIdx(0);
          setWordIdx((wordIdx + 1) % words.length);
        } else {
          setCharIdx(charIdx - 1);
        }
      }
    }, deleting ? deletingSpeed : typingSpeed);

    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, typingSpeed, deletingSpeed, pauseMs]);

  return display;
}

/* ─── Counter animation component ─── */
function AnimatedCounter({ target, suffix = '', label, icon }: { target: number; suffix?: string; label: string; icon: React.ReactNode }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const [displayVal, setDisplayVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const unsub = rounded.on('change', (v) => setDisplayVal(v));
    return unsub;
  }, [rounded]);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          animate(count, target, { duration: 1.8, ease: 'easeOut' });
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [count, target, hasAnimated]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center space-y-2"
    >
      <div className="w-11 h-11 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto text-primary shadow-inner">
        {icon}
      </div>
      <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-black text-on-surface">
        {displayVal}{suffix}
      </p>
      <p className="text-xs font-semibold text-secondary uppercase tracking-wider">{label}</p>
    </motion.div>
  );
}

export default function Home() {
  const { openResumeModal } = useResume();
  const { data } = usePortfolio();
  const profile = data.profile;
  const evaRef = useRef<EvaRobot3DHandle>(null);
  const profilePhoto = apiUrl(profile.avatar || '/api/media/photo.jpeg');
  const fallbackPhoto = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbP2YBtAFxczXkeHcT8JNMSVr2yzk8p6G2JYcvF40oQcAfvIQVuA2IJR55TEc6jm2xekbJG13L2TPTlzwd8fGWfyWy1BCuvdAabnPy5kvtSly_UdXMzm1jrWbF8xv9BbLTDVCrtLEh_uTlgezMVxSXA8DjJbDI4XZfg4NzJXHWabeuk7rjcaQOMhvYamdnOMTJe1o53M6fPRfIyP3MaXGVw5G5oxjA-D6A2KPi3yztmipceIaTfZLPmtUurjhNJDvxx1n1i1uv_9k';

  const typedRole = useTypingEffect(profile.titles && profile.titles.length > 0 ? profile.titles : [
    'AI/ML Engineer',
    'Full Stack Developer',
    'Cloud Support Engineer',
    'Deep Learning Enthusiast',
  ]);

  const certifications = [
    'Python Django Full Stack',
    'Intro to AI — Infosys',
    'Intro to Deep Learning',
    'Intro to NLP',
  ];

  return (
    <div id="about" className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center hero-gradient pt-32 sm:pt-36 md:pt-44 lg:pt-48 pb-16 sm:pb-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 w-full my-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold text-on-surface leading-[1.1] tracking-tight mb-2">
                  Hey, I'm <br />
                  <span className="text-primary mt-1 inline-block">{profile.name}</span>
                </h1>
                <h2 className="font-display text-2xl sm:text-3xl text-secondary font-semibold h-10 flex items-center">
                  <span className="text-primary">{typedRole}</span>
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
                    className="inline-block w-0.5 h-6 bg-primary ml-1 align-middle"
                  />
                </h2>
                <p className="font-sans text-lg text-on-surface-variant max-w-lg mt-4 leading-relaxed">
                  {profile.bio}
                </p>
                <p className="font-sans text-sm text-secondary mt-2">Based in {profile.location}</p>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <a href="#projects">
                  <button className="bg-primary-container text-white px-8 py-4 rounded-2xl font-display font-semibold shadow-lg shadow-primary/20 hover:-translate-y-1 transition-all flex items-center gap-2 cursor-pointer">
                    View Projects
                    <ArrowRight size={18} />
                  </button>
                </a>
                <a href="#contact">
                  <button className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-on-surface px-8 py-4 rounded-2xl font-display font-semibold hover:bg-surface-container-low transition-all cursor-pointer">
                    Contact Me
                  </button>
                </a>
                <button 
                  type="button"
                  onClick={openResumeModal}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-on-surface px-8 py-4 rounded-2xl font-display font-semibold hover:bg-surface-container-low hover:border-primary/40 transition-all flex items-center gap-2 cursor-pointer shadow-sm hover:shadow-md active:scale-95"
                >
                  <FileText size={18} className="text-primary" />
                  Resume
                </button>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative flex flex-col items-center justify-center w-full"
            >
              <EvaRobot3D ref={evaRef} />
              <button
                type="button"
                onClick={() => evaRef.current?.triggerClickReaction()}
                className="-mt-4 relative z-20 px-4 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/80 border border-sky-300/80 dark:border-sky-500/60 shadow-lg shadow-sky-500/20 flex items-center gap-2 select-none transition-transform hover:scale-105 active:scale-95 backdrop-blur-sm cursor-pointer"
                title="Tap to interact with Eva!"
              >
                <Sparkles size={15} className="text-sky-500 dark:text-sky-400 animate-spin" />
                <span className="text-xs font-bold text-sky-700 dark:text-sky-300 tracking-wide">
                  Tap her to say hi
                </span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Animated Stats Counter Section */}
      <section className="py-16 bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatedCounter target={profile.stats?.projectsCount || data.projects.length || 6} suffix="+" label="Projects Built" icon={<FolderGit2 size={24} />} />
            <AnimatedCounter target={profile.stats?.internshipsCount || data.experiences.length || 3} label="Internships" icon={<Briefcase size={24} />} />
            <AnimatedCounter target={profile.stats?.certificationsCount || data.certifications.length || 4} label="Certifications" icon={<Award size={24} />} />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-white dark:bg-gray-900">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="w-full md:w-5/12 relative"
            >
              <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl relative z-10">
                <img 
                  alt="Tony Joy Professional Portrait" 
                  className="w-full h-full object-cover" 
                  src={profilePhoto}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackPhoto;
                  }}
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-secondary-container rounded-full -z-0 opacity-40 blur-2xl"></div>
              <div className="absolute -top-6 -left-6 w-48 h-48 bg-primary-container rounded-full -z-0 opacity-10 blur-2xl"></div>
            </motion.div>

            <div className="w-full md:w-7/12 space-y-8">
              <div className="space-y-2">
                <p className="text-primary font-display text-sm font-semibold uppercase tracking-[0.2em]">The Engineer Behind the Code</p>
                <h2 className="font-display text-4xl lg:text-5xl font-bold text-on-surface leading-tight">Building real-world AI experiences with practical engineering</h2>
              </div>
              
              <div className="space-y-4 text-on-surface-variant text-lg leading-relaxed">
                <p>
                  I am currently focused on combining machine learning with product-oriented development. My recent work includes CNN-based emotion detection and speech analysis pipelines integrated into usable web platforms.
                </p>
                <p>
                  Alongside AI work, I have hands-on internship experience in Django, React.js, Node.js, and Next.js projects. I enjoy solving meaningful problems through strong data preprocessing, model training, and deployable end-to-end systems.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl">
                    <Verified className="text-primary" size={24} />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold">3 Internships</p>
                    <p className="text-sm text-secondary font-medium">Full-Stack Experience</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-xl">
                    <CloudOff className="text-primary rotate-180" size={24} />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold">6+ Projects</p>
                    <p className="text-sm text-secondary font-medium">AI + Web Portfolio Work</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button 
                  type="button"
                  onClick={openResumeModal}
                  className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3.5 rounded-2xl font-display font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20 active:scale-95 cursor-pointer"
                >
                  <FileText size={18} />
                  View Resume
                </button>
                <button 
                  type="button"
                  onClick={() => downloadResume('Tony_Joy_Resume.pdf')}
                  className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-on-surface px-5 py-3.5 rounded-2xl font-display font-semibold hover:bg-gray-50 dark:hover:bg-gray-750 transition-all cursor-pointer text-sm shadow-sm active:scale-95"
                  title="Download PDF to local device"
                >
                  <Download size={16} />
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications Strip */}
      <section className="py-16 bg-surface-container-low dark:bg-gray-800/50">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <div className="text-center mb-12">
            <span className="text-primary font-display text-sm font-semibold uppercase tracking-[0.2em]">Verified Knowledge</span>
            <h3 className="font-display text-3xl font-bold text-on-surface mt-2">Professional Certifications</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {certifications.map((cert, idx) => (
              <motion.div
                key={cert}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Award className="text-primary" size={20} />
                </div>
                <p className="text-sm font-bold text-on-surface leading-snug">{cert}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
