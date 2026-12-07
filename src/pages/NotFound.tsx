import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-lg space-y-8"
      >
        <div className="relative inline-block">
          <span className="font-display text-[160px] lg:text-[200px] font-black text-primary/5 leading-none select-none">
            404
          </span>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="text-7xl">🚀</span>
          </motion.div>
        </div>

        <div className="space-y-4">
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-on-surface">
            Lost in space
          </h1>
          <p className="text-on-surface-variant text-lg leading-relaxed max-w-md mx-auto">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 justify-center pt-4">
          <Link to="/">
            <button className="bg-primary-container text-white px-8 py-4 rounded-xl font-display text-sm font-semibold shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all flex items-center gap-2">
              <Home size={18} />
              Back to Home
            </button>
          </Link>
          <button
            onClick={() => window.history.back()}
            className="bg-white border border-gray-200 text-on-surface px-8 py-4 rounded-xl font-display text-sm font-semibold hover:bg-surface-container-low transition-all flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>
      </motion.div>
    </main>
  );
}
