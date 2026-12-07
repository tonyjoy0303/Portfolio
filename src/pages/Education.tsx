import { BookOpen, Verified, Cloud, Terminal, Server, Globe, Award } from 'lucide-react';
import { motion } from 'motion/react';
import EvaPeeking from '../components/EvaPeeking';
import { usePortfolio } from '../context/PortfolioContext';

function renderCertIcon(icon: string) {
  switch (icon?.toLowerCase()) {
    case 'cloud': return <Cloud className="text-orange-500" size={24} />;
    case 'globe': return <Globe className="text-blue-500" size={24} />;
    case 'server': return <Server className="text-indigo-500" size={24} />;
    case 'terminal': return <Terminal className="text-slate-700 dark:text-slate-300" size={24} />;
    default: return <Award className="text-primary" size={24} />;
  }
}

export default function Education() {
  const { data } = usePortfolio();
  const certifications = data.certifications && data.certifications.length > 0 ? data.certifications : [
    { id: '1', title: 'Python Django Full Stack Developer', level: 'Luminar Technolabs (A+ Grade)', icon: 'Cloud' },
    { id: '2', title: 'Introduction to Artificial Intelligence', level: 'Infosys Springboard', icon: 'Globe' },
    { id: '3', title: 'Introduction to Deep Learning', level: 'Infosys Springboard', icon: 'Server' },
    { id: '4', title: 'Introduction to Natural Language Processing', level: 'Infosys Springboard', icon: 'Terminal' }
  ];

  const educationList = data.education && data.education.length > 0 ? data.education : [];
  const courseworkList = data.coursework && data.coursework.length > 0 ? data.coursework : [
    { id: '1', title: 'Core Technical Domains', items: ["Machine Learning", "Artificial Intelligence", "Data Structures", "Probability & Statistics"] },
    { id: '2', title: 'Modern Infrastructure', items: ["Programming Languages & Tools", "Core Computer Science", "Development Workflows"] }
  ];

  return (
    <section id="education" className="relative w-full overflow-x-clip">
      {/* Eva pinned at the top/start of the Education section */}
      <EvaPeeking sectionId="education" />
      
      <main className="pt-24 pb-24 max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Hero Section */}
        <section className="mb-16 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-display text-xs font-bold tracking-widest mb-4">
              ACADEMIC JOURNEY
            </div>
            <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white mb-4 leading-tight tracking-tight">Academic Foundation</h1>
            <p className="font-sans text-base text-secondary max-w-xl leading-relaxed">
              Formal computer application training with a strong AI/ML learning track and continuous upskilling through certifications.
            </p>
          </motion.div>
        </section>

        {/* Education & Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">Degrees & Specializations</h2>
            <p className="font-sans text-sm text-secondary leading-relaxed mb-8">A chronological view of my formal technical training and academic achievements.</p>

            <div className="bg-slate-900 dark:bg-gray-800/90 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden group border border-slate-800">
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-blue-500/20 transition-colors pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-8 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                  <BookOpen className="text-blue-400" size={20} />
                </div>
                <h2 className="font-display text-xl font-bold leading-none">Key Coursework</h2>
              </div>
              <div className="space-y-8 relative z-10">
                {courseworkList.map(cw => (
                  <div key={cw.id || cw.title}>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em] mb-3">{cw.title}</p>
                    <div className="flex flex-wrap gap-2">
                      {cw.items.map(course => (
                        <span key={course} className="border border-slate-700 text-slate-300 px-3.5 py-1.5 rounded-xl text-xs font-semibold hover:border-blue-400 hover:text-white transition-all cursor-default">
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            {/* Dynamic Degrees List */}
            {educationList.map((edu, idx) => (
              <motion.div
                key={edu.id || edu.degree}
                whileHover={{ x: 4 }}
                className={`bg-white dark:bg-gray-800 p-8 rounded-3xl soft-card-shadow border-l-8 ${
                  idx === 0 ? 'border-primary' : 'border-gray-200 dark:border-gray-600'
                } border-t border-r border-b border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between gap-6`}
              >
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white leading-tight">{edu.degree}</h3>
                    <p className="text-primary font-bold font-display text-sm tracking-tight mt-1">
                      {edu.institution} • {edu.period}
                    </p>
                  </div>
                  <p className="text-on-surface-variant text-sm leading-relaxed max-w-xl">
                    {edu.desc}
                  </p>
                  {edu.highlights && edu.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {edu.highlights.map(medal => (
                        <span key={medal} className="bg-surface-container dark:bg-gray-700/60 text-secondary dark:text-gray-300 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border border-gray-100 dark:border-gray-700">
                          {medal}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {edu.score && (
                  <div className="text-left md:text-right flex flex-col justify-start shrink-0">
                    <span className="text-secondary dark:text-gray-400 font-display font-black text-xl">{edu.score}</span>
                  </div>
                )}
              </motion.div>
            ))}

            {/* Certifications Card */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-3 mb-8">
                <Verified className="text-primary" size={24} />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Professional Certifications</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certifications.map((cert) => (
                  <div key={cert.id || cert.title} className="flex items-center gap-4 p-4 rounded-2xl bg-surface dark:bg-gray-700/40 border border-slate-100 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-100 transition-all cursor-default group">
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
                      {renderCertIcon(cert.icon)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{cert.title}</p>
                      <p className="text-xs text-slate-500 dark:text-gray-400 font-semibold uppercase tracking-wider mt-0.5">{cert.level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </section>
  );
}
