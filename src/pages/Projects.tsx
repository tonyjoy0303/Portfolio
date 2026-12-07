import { useRef, useState, useEffect } from 'react';
import { ExternalLink, Code, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { apiUrl } from '../utils/apiUrl';

export default function Projects() {
  const { data } = usePortfolio();
  const projects = data.projects;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 20);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 20);

      // Estimate active card index
      const cardWidth = scrollRef.current.clientWidth < 640 ? 270 : 330;
      const index = Math.round(scrollLeft / cardWidth);
      setActiveIndex(Math.min(Math.max(index, 0), projects.length - 1));
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollButtons();
    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    window.addEventListener('resize', updateScrollButtons);

    return () => {
      el.removeEventListener('scroll', updateScrollButtons);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [projects.length]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const cardWidth = 380;
      const scrollAmount = direction === 'left' ? -cardWidth : cardWidth;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollToIndex = (index: number) => {
    if (scrollRef.current) {
      const cardWidth = 380;
      scrollRef.current.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
    }
  };

  return (
    <main id="projects" className="pt-24 pb-24 max-w-[1200px] mx-auto px-4 sm:px-8 overflow-hidden">
      {/* Section Header */}
      <section className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl"
        >
          <span className="text-primary font-display text-sm font-semibold tracking-widest mb-2 block uppercase">
            Selected Works
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
            Crafting digital experiences through precise engineering
          </h1>
          <p className="font-sans text-base text-secondary leading-relaxed">
            A portfolio spanning AI-enhanced applications, full-stack products, and practical systems built for real-world usage.
          </p>
        </motion.div>

        {/* Carousel Controls & Noticeable Badge */}
        <div className="flex items-center gap-3 self-start md:self-end">
          <div className="flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 border border-primary/30 px-3.5 py-1.5 rounded-full shadow-sm ring-2 ring-primary/10 animate-pulse">
            <span className="tracking-wider uppercase text-xs">Scroll Right</span>
            <ArrowRight size={15} strokeWidth={2.5} className="text-primary" />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
              className={`p-2.5 rounded-full border transition-all duration-300 flex items-center justify-center ${
                canScrollLeft
                  ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-on-surface hover:bg-primary hover:text-white hover:border-primary shadow-sm active:scale-95 cursor-pointer'
                  : 'bg-surface-container-low border-gray-100 dark:border-gray-800 text-gray-300 opacity-40 cursor-not-allowed'
              }`}
            >
              <ChevronLeft size={18} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              aria-label="Scroll right"
              className={`p-2.5 rounded-full border transition-all duration-300 flex items-center justify-center ${
                canScrollRight
                  ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-on-surface hover:bg-primary hover:text-white hover:border-primary shadow-sm active:scale-95 cursor-pointer'
                  : 'bg-surface-container-low border-gray-100 dark:border-gray-800 text-gray-300 opacity-40 cursor-not-allowed'
              }`}
            >
              <ChevronRight size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </section>

      {/* Horizontal Scrolling Track */}
      <div className="relative -mx-4 sm:-mx-8 px-4 sm:px-8">
        <motion.div
          ref={scrollRef}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1,
                delayChildren: 0.05,
              },
            },
          }}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-6 pt-2 cursor-grab active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((project, idx) => (
            <motion.article
              key={project.title}
              variants={{
                hidden: {
                  opacity: 0,
                  y: 40,
                  scale: 0.94,
                  filter: 'blur(4px)',
                },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: 'blur(0px)',
                  transition: {
                    type: 'spring',
                    stiffness: 110,
                    damping: 16,
                    mass: 0.8,
                  },
                },
              }}
              whileHover={{
                y: -8,
                transition: { type: 'spring', stiffness: 400, damping: 25 },
              }}
              className="w-[85vw] sm:w-[340px] md:w-[360px] lg:w-[380px] shrink-0 snap-start bg-white dark:bg-gray-800 rounded-3xl soft-card-shadow hover-card-shadow transition-shadow duration-500 overflow-hidden flex flex-col group border border-gray-100/80 dark:border-gray-700/80 flex-none"
            >
              <div className="aspect-[16/10] relative overflow-hidden bg-surface-container-low">
                <img
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  src={apiUrl(project.image)}
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = apiUrl('/api/media/actory.webp');
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white font-display text-xs font-semibold px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {idx + 1} / {projects.length}
                </div>
              </div>

              <div className="p-6 sm:p-7 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold mb-2 text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                    {project.title}
                  </h3>
                  <p className="font-sans text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-3">
                    {project.desc}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tags.map(tag => (
                      <span
                        key={tag}
                        className="bg-surface-container-low text-secondary font-display text-xs font-medium px-2.5 py-1 rounded-full border border-gray-100 dark:border-gray-700 transition-colors group-hover:border-primary/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  {project.live ? (
                    <a
                      className="text-primary font-display text-xs font-bold flex items-center gap-1 hover:underline decoration-2 underline-offset-4"
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Live Demo <ExternalLink size={13} strokeWidth={2.5} />
                    </a>
                  ) : null}
                  {project.github ? (
                    <a
                      className="text-secondary font-display text-xs font-bold flex items-center gap-1 hover:text-on-surface transition-colors"
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub <Code size={13} strokeWidth={2.5} />
                    </a>
                  ) : null}
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>

      {/* Interactive Pagination Dots / Indicators */}
      <div className="flex justify-center items-center gap-1.5 mt-3">
        {projects.map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollToIndex(idx)}
            aria-label={`Go to project ${idx + 1}`}
            className={`h-1.5 transition-all duration-300 rounded-full cursor-pointer ${
              activeIndex === idx
                ? 'w-6 bg-primary'
                : 'w-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'
            }`}
          />
        ))}
      </div>
    </main>
  );
}
