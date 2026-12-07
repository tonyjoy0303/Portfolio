import { Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'motion/react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme');
      if (stored) return stored === 'dark';
      return true; // Default to dark mode
    }
    return true;
  });

  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const controls = useAnimation();
  const y = useMotionValue(0);
  
  // Base rope height is longer (40px). As the handle is dragged down, it stretches.
  const ropeHeight = useTransform(y, [0, 80], [40, 120]);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const handleDragStart = () => setIsDragging(true);
  
  const handleDragEnd = (event: any, info: any) => {
    setIsDragging(false);
    if (info.offset.y > 40) {
      setDark(!dark);
    }
    // Snap back to original position with spring bounce
    controls.start({ y: 0, transition: { type: 'spring', stiffness: 350, damping: 18 } });
  };

  return (
    <motion.div 
      className="relative flex flex-col items-center justify-start w-10 origin-top z-[100] overflow-visible -top-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      animate={isHovered || isDragging ? { rotate: 0 } : { rotate: [-7, 7, -7] }}
      transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
    >
      {/* Tooltip */}
      {isHovered && !isDragging && (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute right-[45px] top-12 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pointer-events-none whitespace-nowrap bg-white/80 dark:bg-gray-800/80 px-2 py-1 rounded-md backdrop-blur-sm border border-gray-100 dark:border-gray-700"
        >
          Pull down
        </motion.div>
      )}

      {/* The Rope */}
      <motion.div
        style={{ height: ropeHeight }}
        className="absolute top-0 w-[3px] bg-gray-300 dark:bg-gray-600 shadow-inner origin-top z-0"
      />
      
      {/* The Handle */}
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.5 }}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        animate={controls}
        style={{ y }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="absolute top-[40px] w-9 h-9 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[0_4px_12px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.4)] border border-gray-100 dark:border-gray-700 z-10"
        aria-label="Pull to toggle theme"
      >
        {/* Connection ring */}
        <div className="absolute -top-1.5 w-2 h-2 rounded-full border-2 border-gray-300 dark:border-gray-500 bg-transparent" />
        
        <motion.div
          key={dark ? 'moon' : 'sun'}
          initial={{ rotate: dark ? -120 : 120, opacity: 0, scale: 0.85 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {dark ? (
            <Moon size={16} className="text-blue-400" />
          ) : (
            <Sun size={16} className="text-amber-500" />
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
