import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  Check, 
  Printer, 
  Layers
} from 'lucide-react';
import { RESUME_PAGES, downloadResume } from '../utils/resumeData';
import { apiUrl } from '../utils/apiUrl';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl?: string;
}

export default function ResumeModal({
  isOpen,
  onClose,
  pdfUrl = '/api/resume/pdf',
}: ResumeModalProps) {
  const [resumePages, setResumePages] = useState<string[]>(RESUME_PAGES);
  const [resumeFilename, setResumeFilename] = useState<string>('Tony_Joy_Resume.pdf');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'all' | 'single'>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  // Fetch resume metadata/pages from MongoDB API when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch(apiUrl('/api/resume'))
      .then((res) => (res.ok ? res.json() : null))
      .then((meta) => {
        if (!active || !meta) return;
        if (Array.isArray(meta.pages) && meta.pages.length > 0) {
          setResumePages(meta.pages);
        }
        if (typeof meta.filename === 'string' && meta.filename.trim()) {
          setResumeFilename(meta.filename.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Prevent background scroll when modal is open and handle ESC key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && viewMode === 'single') {
        setCurrentPage((prev) => Math.min(prev + 1, resumePages.length));
      } else if (e.key === 'ArrowLeft' && viewMode === 'single') {
        setCurrentPage((prev) => Math.max(prev - 1, 1));
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, viewMode, resumePages.length]);

  // Reset zoom and page state when modal reopens
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setCurrentPage(1);
      setDownloadSuccess(false);
    }
  }, [isOpen]);

  const handleDownload = async () => {
    setDownloading(true);
    const success = await downloadResume(resumeFilename);
    if (success) {
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    }
    setDownloading(false);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(Number((prev + 0.15).toFixed(2)), 1.8));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(Number((prev - 0.15).toFixed(2)), 0.65));
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Tony Joy — Resume</title>
          <style>
            body { margin: 0; padding: 0; display: flex; flex-direction: column; align-items: center; background: #fff; }
            img { max-width: 100%; height: auto; page-break-after: always; margin-bottom: 20px; }
            @media print {
              img { max-width: 100%; page-break-after: always; margin-bottom: 0; }
            }
          </style>
        </head>
        <body>
          <img src="${RESUME_PAGES[0]}" alt="Resume Page 1" />
          <img src="${RESUME_PAGES[1]}" alt="Resume Page 2" />
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: 'spring', damping: 25, stiffness: 320 }}
            className="relative z-10 w-full max-w-5xl h-[94vh] max-h-[960px] bg-white dark:bg-gray-900 rounded-2xl md:rounded-3xl shadow-2xl flex flex-col border border-gray-200 dark:border-gray-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header / Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 py-3 border-b border-gray-100 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur shrink-0">
              {/* Title & Document Info */}
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-primary flex items-center justify-center shrink-0">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 id="resume-modal-title" className="font-display text-sm sm:text-base font-bold text-on-surface flex items-center gap-2">
                    Tony Joy — Resume
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-secondary">
                    <span className="hidden sm:inline">2 Pages</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="text-primary font-medium">MCA • Full Stack & AI</span>
                  </div>
                </div>
              </div>

              {/* Viewer Controls (Zoom, Page Switcher, Download, Close) */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* View Mode Switcher */}
                <div className="hidden md:flex items-center bg-gray-100 dark:bg-gray-800 p-0.5 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setViewMode('all')}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
                      viewMode === 'all'
                        ? 'bg-white dark:bg-gray-700 text-primary shadow-xs font-bold'
                        : 'text-gray-600 dark:text-gray-400 hover:text-on-surface'
                    }`}
                    title="View all pages in scroll view"
                  >
                    <Layers size={13} />
                    <span>All Pages</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('single')}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
                      viewMode === 'single'
                        ? 'bg-white dark:bg-gray-700 text-primary shadow-xs font-bold'
                        : 'text-gray-600 dark:text-gray-400 hover:text-on-surface'
                    }`}
                    title="View single page with pagination"
                  >
                    <span>Single Page</span>
                  </button>
                </div>

                {/* Page Pagination Controls (in single page mode) */}
                {viewMode === 'single' && (
                  <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-xl text-xs text-on-surface">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                      aria-label="Previous Page"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <span className="font-semibold px-1 text-xs">
                      {currentPage} / {resumePages.length}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage >= resumePages.length}
                      onClick={() => setCurrentPage((p) => Math.min(resumePages.length, p + 1))}
                      className="p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                      aria-label="Next Page"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}

                {/* Zoom Controls */}
                <div className="hidden sm:flex items-center gap-0.5 bg-gray-100 dark:bg-gray-800 p-0.5 rounded-xl">
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    title="Zoom Out"
                    aria-label="Zoom Out"
                  >
                    <ZoomOut size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetZoom}
                    className="px-1.5 py-1 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer min-w-[42px] text-center"
                    title="Reset Zoom"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    title="Zoom In"
                    aria-label="Zoom In"
                  >
                    <ZoomIn size={15} />
                  </button>
                </div>

                {/* Print button */}
                <button
                  type="button"
                  onClick={handlePrint}
                  className="hidden sm:flex items-center justify-center p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer border border-gray-200 dark:border-gray-700"
                  title="Print Resume"
                  aria-label="Print Resume"
                >
                  <Printer size={16} />
                </button>

                {/* Prominent Download Button */}
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold font-display shadow-md transition-all active:scale-95 cursor-pointer ${
                    downloadSuccess 
                      ? 'bg-emerald-600 text-white shadow-emerald-600/20' 
                      : 'bg-primary text-white hover:bg-blue-700 shadow-primary/20'
                  }`}
                  title="Download Tony Joy Resume (PDF)"
                >
                  {downloadSuccess ? (
                    <>
                      <Check size={16} className="text-white animate-in zoom-in-50" />
                      <span>Downloaded!</span>
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer ml-1"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Document Canvas / Pages Viewer Area */}
            <div className="flex-1 w-full bg-slate-100 dark:bg-slate-950 overflow-y-auto overflow-x-auto p-4 sm:p-6 md:p-8 flex justify-center items-start">
              <div 
                className="flex flex-col items-center gap-6 sm:gap-8 transition-transform duration-150 ease-out origin-top max-w-full"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
              >
                {viewMode === 'all' ? (
                  // Continuous Vertical Scroll Mode: Page 1 and Page 2
                  resumePages.map((pageUrl, idx) => (
                    <div 
                      key={pageUrl} 
                      className="relative bg-white shadow-xl shadow-slate-300/60 dark:shadow-black/70 rounded-md sm:rounded-lg overflow-hidden border border-slate-200/80 dark:border-slate-800 max-w-[850px] w-full"
                    >
                      {/* Page badge */}
                      <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 opacity-70 hover:opacity-100 transition-opacity">
                        Page {idx + 1} of {resumePages.length}
                      </div>
                      <img 
                        src={apiUrl(pageUrl)} 
                        alt={`Tony Joy Resume — Page ${idx + 1}`}
                        className="w-full h-auto block select-none pointer-events-auto"
                        loading={idx === 0 ? "eager" : "lazy"}
                      />
                    </div>
                  ))
                ) : (
                  // Single Page View Mode
                  <div className="relative bg-white shadow-xl shadow-slate-300/60 dark:shadow-black/70 rounded-md sm:rounded-lg overflow-hidden border border-slate-200/80 dark:border-slate-800 max-w-[850px] w-full">
                    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 opacity-70 hover:opacity-100 transition-opacity">
                      Page {currentPage} of {resumePages.length}
                    </div>
                    <img 
                      src={apiUrl(resumePages[currentPage - 1])} 
                      alt={`Tony Joy Resume — Page ${currentPage}`}
                      className="w-full h-auto block select-none pointer-events-auto"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Mobile Floating Bar for Quick Page Navigation & Download */}
            <div className="sm:hidden px-4 py-2.5 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-bold"
                >
                  <ZoomOut size={14} />
                </button>
                <span className="text-xs font-semibold text-secondary">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-bold"
                >
                  <ZoomIn size={14} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm"
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
