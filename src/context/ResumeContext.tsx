import React, { createContext, useContext, useState } from 'react';
import ResumeModal from '../components/ResumeModal';
import { apiUrl } from '../utils/apiUrl';

interface ResumeContextType {
  openResumeModal: () => void;
  closeResumeModal: () => void;
  isResumeModalOpen: boolean;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

export const ResumeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openResumeModal = () => setIsOpen(true);
  const closeResumeModal = () => setIsOpen(false);

  return (
    <ResumeContext.Provider value={{ openResumeModal, closeResumeModal, isResumeModalOpen: isOpen }}>
      {children}
      <ResumeModal isOpen={isOpen} onClose={closeResumeModal} pdfUrl={apiUrl('/api/resume/pdf')} />
    </ResumeContext.Provider>
  );
};

export const useResume = (): ResumeContextType => {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
};
