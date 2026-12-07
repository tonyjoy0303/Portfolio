const footerLinks = [
  { name: 'GitHub', url: 'https://github.com/tonyjoy0303' },
  { name: 'LinkedIn', url: 'https://linkedin.com/in/tonyjoy03' },
  { name: 'Email', url: 'mailto:tonyjoyjp@gmail.com' },
  { name: 'Phone', url: 'tel:+917902584101' },
];

export default function Footer() {
  return (
    <footer className="w-full py-12 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col items-center md:items-start">
          <p className="font-display text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 text-center md:text-left">
            © 2026 Tony Joy. AI/ML and full-stack engineering.
          </p>
        </div>
        
        <div className="flex gap-6 flex-wrap justify-center">
          {footerLinks.map((link) => (
            <a
              key={link.name}
              href={link.url}
              className="font-display text-xs uppercase tracking-wider text-gray-400 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors focus:ring-2 focus:ring-blue-500 rounded px-1"
            >
              {link.name}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
