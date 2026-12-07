import { Briefcase, Trophy, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import Scroll3DExperience from '../components/Scroll3DExperience';
import { usePortfolio } from '../context/PortfolioContext';

export default function Experience() {
  const { data } = usePortfolio();
  const experiences = data.experiences;

  return (
    <main id="experience" className="pt-24 pb-24">
      <section className="max-w-[1200px] mx-auto px-4 sm:px-8 mb-16 pt-4">
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <span className="text-blue-600 font-display text-xs font-semibold uppercase tracking-widest block mb-1">Professional Journey</span>
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight">Experience & Growth</h1>
          <p className="text-secondary text-base font-sans mt-2 max-w-xl leading-relaxed">
            Internship experience across full-stack web development with growing focus on practical AI-enhanced solutions.
          </p>
        </motion.div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-8 mb-20">
        <div className="relative border-l-2 border-gray-200 dark:border-gray-700 ml-4 sm:ml-6 pl-6 sm:pl-8 space-y-12">
          {experiences.map((item) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute -left-[37px] sm:-left-[45px] top-0 bg-white dark:bg-gray-800 border-2 border-blue-600 w-10 h-10 rounded-full flex items-center justify-center z-10 shadow-sm">
                <Briefcase className="text-blue-600" size={18} />
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 soft-card-shadow border border-gray-100 dark:border-gray-700 hover-card-shadow transition-all duration-500">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                  <div>
                    <span className="bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3.5 py-1 rounded-full text-xs font-bold font-display uppercase tracking-wider">{item.period}</span>
                    <h3 className="font-display text-xl font-bold mt-3 text-gray-900 dark:text-white">{item.title}</h3>
                    <p className="text-secondary text-sm font-sans font-medium mt-1">{item.org}</p>
                  </div>
                </div>
                <div className="mt-6 space-y-6">
                  <ul className="space-y-3">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-3">
                        <CheckCircle2 className="text-blue-600 shrink-0 mt-1" size={18} />
                        <p className="text-on-surface-variant text-sm leading-relaxed">{point}</p>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span key={tag} className="bg-surface-container-low dark:bg-gray-700/60 text-secondary dark:text-gray-300 px-3.5 py-1.5 rounded-full text-xs font-bold border border-gray-100 dark:border-gray-700 uppercase tracking-tight">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -left-[37px] sm:-left-[45px] top-0 bg-white dark:bg-gray-800 border-2 border-blue-600 w-10 h-10 rounded-full flex items-center justify-center z-10 shadow-sm">
              <Trophy className="text-blue-600" size={18} />
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 soft-card-shadow border border-gray-100 dark:border-gray-700 hover-card-shadow transition-all duration-500">
              <span className="bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3.5 py-1 rounded-full text-xs font-bold font-display uppercase tracking-wider">Achievement</span>
              <h3 className="font-display text-xl font-bold mt-3 text-gray-900 dark:text-white">Director's Honours List</h3>
              <p className="text-secondary text-sm font-sans font-medium mt-1">Recognized in S2 for securing 8.34 CGPA</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-4 sm:px-8 mb-20">
        <Scroll3DExperience variant="track" />
      </section>
    </main>
  );
}
