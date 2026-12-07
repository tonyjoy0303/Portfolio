import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  PortfolioData, 
  ProfileData, 
  ProjectItem, 
  SkillCategory, 
  SpecializedService, 
  ExperienceItem, 
  EducationItem, 
  CertificationItem 
} from '../types/portfolio';
import { initialPortfolioData } from '../../server/data/initialData';
import { apiUrl } from '../utils/apiUrl';
import { useAuth } from './AuthContext';

interface PortfolioContextType {
  data: PortfolioData;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  
  // Profile
  updateProfile: (profile: Partial<ProfileData>) => Promise<boolean>;
  
  // Projects
  addProject: (project: Omit<ProjectItem, 'id'>) => Promise<boolean>;
  updateProject: (id: string, project: Partial<ProjectItem>) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  
  // Skills
  addSkillCategory: (cat: Omit<SkillCategory, 'id'>) => Promise<boolean>;
  updateSkillCategory: (id: string, cat: Partial<SkillCategory>) => Promise<boolean>;
  deleteSkillCategory: (id: string) => Promise<boolean>;
  
  // Services
  addService: (service: Omit<SpecializedService, 'id'>) => Promise<boolean>;
  updateService: (id: string, service: Partial<SpecializedService>) => Promise<boolean>;
  deleteService: (id: string) => Promise<boolean>;
  
  // Experience
  addExperience: (exp: Omit<ExperienceItem, 'id'>) => Promise<boolean>;
  updateExperience: (id: string, exp: Partial<ExperienceItem>) => Promise<boolean>;
  deleteExperience: (id: string) => Promise<boolean>;
  
  // Education
  addEducation: (edu: Omit<EducationItem, 'id'>) => Promise<boolean>;
  updateEducation: (id: string, edu: Partial<EducationItem>) => Promise<boolean>;
  deleteEducation: (id: string) => Promise<boolean>;
  
  // Certifications
  addCertification: (cert: Omit<CertificationItem, 'id'>) => Promise<boolean>;
  updateCertification: (id: string, cert: Partial<CertificationItem>) => Promise<boolean>;
  deleteCertification: (id: string) => Promise<boolean>;
  
  // Contact messages
  sendMessage: (name: string, email: string, message: string) => Promise<{ success: boolean; message?: string }>;
  markMessageRead: (id: string, read?: boolean) => Promise<boolean>;
  deleteMessage: (id: string) => Promise<boolean>;
  
  // Media upload
  uploadImage: (file: File) => Promise<{ success: boolean; url?: string; error?: string }>;

  // Storage & MongoDB sync
  storageStatus: {
    connected: boolean;
    storage: 'mongodb' | 'json';
    dbName: string | null;
    uriConfigured: boolean;
    lastError: string | null;
  } | null;
  refreshStorageStatus: () => Promise<void>;
  syncToMongo: () => Promise<{ success: boolean; message?: string; error?: string }>;

  // Reset
  resetAllData: () => Promise<boolean>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const { token, signOut } = useAuth();
  const [data, setData] = useState<PortfolioData>(initialPortfolioData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storageStatus, setStorageStatus] = useState<PortfolioContextType['storageStatus']>(null);

  const getAuthHeaders = useCallback(
    (includeJson = false): Record<string, string> => {
      const headers: Record<string, string> = {};
      if (includeJson) {
        headers['Content-Type'] = 'application/json';
      }
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    },
    [token]
  );

  const handleUnauthorized = useCallback(
    (status: number) => {
      if (status === 401 && token) {
        signOut();
      }
    },
    [token, signOut]
  );

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/portfolio'), {
        headers: getAuthHeaders(false),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json: PortfolioData = await res.json();
      setData(json);
      setError(null);
    } catch (err: any) {
      console.warn('Backend fetch failed, utilizing loaded cache:', err);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const refreshStorageStatus = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/health'));
      if (!res.ok) return;
      const health = await res.json();
      setStorageStatus({
        connected: Boolean(health.connected),
        storage: health.storage === 'mongodb' ? 'mongodb' : 'json',
        dbName: health.dbName || null,
        uriConfigured: Boolean(health.uriConfigured),
        lastError: health.lastError || null,
      });
    } catch {
      // Ignore health check errors on offline fallback
    }
  }, []);

  useEffect(() => {
    refreshData();
    refreshStorageStatus();
  }, [refreshData, refreshStorageStatus]);

  // Profile CRUD
  const updateProfile = async (profileUpdate: Partial<ProfileData>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/profile'), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(profileUpdate)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Update failed');
      }
      const json = await res.json();
      setData(prev => ({ ...prev, profile: json.profile }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Projects CRUD
  const addProject = async (project: Omit<ProjectItem, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/projects'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(project)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Create failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        projects: [json.project, ...prev.projects],
        profile: {
          ...prev.profile,
          stats: { ...prev.profile.stats, projectsCount: prev.projects.length + 1 }
        }
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateProject = async (id: string, project: Partial<ProjectItem>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/projects/${id}`), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(project)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Update failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        projects: prev.projects.map(p => (p.id === id ? json.project : p))
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/projects/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Delete failed');
      }
      setData(prev => ({
        ...prev,
        projects: prev.projects.filter(p => p.id !== id),
        profile: {
          ...prev.profile,
          stats: { ...prev.profile.stats, projectsCount: Math.max(0, prev.projects.length - 1) }
        }
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Skill Categories CRUD
  const addSkillCategory = async (cat: Omit<SkillCategory, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/skills/category'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(cat)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        skillCategories: [...prev.skillCategories, json.category]
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateSkillCategory = async (id: string, cat: Partial<SkillCategory>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/skills/category/${id}`), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(cat)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        skillCategories: prev.skillCategories.map(c => (c.id === id ? json.category : c))
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteSkillCategory = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/skills/category/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        skillCategories: prev.skillCategories.filter(c => c.id !== id)
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Services CRUD
  const addService = async (service: Omit<SpecializedService, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/skills/service'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(service)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({ ...prev, services: [...prev.services, json.service] }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateService = async (id: string, service: Partial<SpecializedService>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/skills/service/${id}`), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(service)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        services: prev.services.map(s => (s.id === id ? json.service : s))
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteService = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/skills/service/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        services: prev.services.filter(s => s.id !== id)
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Experience CRUD
  const addExperience = async (exp: Omit<ExperienceItem, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/experience'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(exp)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        experiences: [json.experience, ...prev.experiences],
        profile: {
          ...prev.profile,
          stats: { ...prev.profile.stats, internshipsCount: prev.experiences.length + 1 }
        }
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateExperience = async (id: string, exp: Partial<ExperienceItem>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/experience/${id}`), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(exp)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        experiences: prev.experiences.map(e => (e.id === id ? json.experience : e))
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteExperience = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/experience/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        experiences: prev.experiences.filter(e => e.id !== id),
        profile: {
          ...prev.profile,
          stats: { ...prev.profile.stats, internshipsCount: Math.max(0, prev.experiences.length - 1) }
        }
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Education CRUD
  const addEducation = async (edu: Omit<EducationItem, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/education'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(edu)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        education: [...prev.education, json.education]
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateEducation = async (id: string, edu: Partial<EducationItem>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/education/${id}`), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(edu)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        education: prev.education.map(e => (e.id === id ? json.education : e))
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteEducation = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/education/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        education: prev.education.filter(e => e.id !== id)
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Certifications CRUD
  const addCertification = async (cert: Omit<CertificationItem, 'id'>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/certifications'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify(cert)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        certifications: [...prev.certifications, json.certification],
        profile: {
          ...prev.profile,
          stats: { ...prev.profile.stats, certificationsCount: prev.certifications.length + 1 }
        }
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateCertification = async (id: string, cert: Partial<CertificationItem>): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/certifications/${id}`), {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify(cert)
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      const json = await res.json();
      setData(prev => ({
        ...prev,
        certifications: prev.certifications.map(c => (c.id === id ? json.certification : c))
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteCertification = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/certifications/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        certifications: prev.certifications.filter(c => c.id !== id),
        profile: {
          ...prev.profile,
          stats: { ...prev.profile.stats, certificationsCount: Math.max(0, prev.certifications.length - 1) }
        }
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Messages
  const sendMessage = async (name: string, email: string, message: string) => {
    try {
      const res = await fetch(apiUrl('/api/messages'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to submit message');
      
      if (json.inquiry && token) {
        setData(prev => ({
          ...prev,
          messages: [json.inquiry, ...(prev.messages || [])]
        }));
      }
      return { success: true, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const markMessageRead = async (id: string, read = true): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/messages/${id}/read`), {
        method: 'PATCH',
        headers: getAuthHeaders(true),
        body: JSON.stringify({ read })
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        messages: prev.messages?.map(m => (m.id === id ? { ...m, read } : m)) || []
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteMessage = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl(`/api/messages/${id}`), {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Failed');
      }
      setData(prev => ({
        ...prev,
        messages: prev.messages?.filter(m => m.id !== id) || []
      }));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  // Media / Cover photo upload
  const uploadImage = async (file: File): Promise<{ success: boolean; url?: string; error?: string }> => {
    try {
      const base64Promise = new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      const dataUrl = await base64Promise;
      const res = await fetch(apiUrl('/api/upload'), {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          dataUrl,
          filename: file.name
        })
      });

      if (!res.ok) {
        handleUnauthorized(res.status);
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Upload failed with status ${res.status}`);
      }

      const json = await res.json();
      return { success: true, url: json.url };
    } catch (err: any) {
      console.error('Upload failed:', err);
      return { success: false, error: err.message || 'Failed to upload image' };
    }
  };

  // Reset
  const resetAllData = async (): Promise<boolean> => {
    try {
      const res = await fetch(apiUrl('/api/reset'), {
        method: 'POST',
        headers: getAuthHeaders(false),
      });
      if (!res.ok) {
        handleUnauthorized(res.status);
        throw new Error('Reset failed');
      }
      const json = await res.json();
      setData(json.data);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const syncToMongo = async (): Promise<{ success: boolean; message?: string; error?: string }> => {
    try {
      const res = await fetch(apiUrl('/api/sync-mongo'), {
        method: 'POST',
        headers: getAuthHeaders(false),
      });
      handleUnauthorized(res.status);
      const body = await res.json();
      if (!res.ok) {
        return { success: false, error: body?.error || 'Failed to sync to MongoDB' };
      }
      await refreshStorageStatus();
      return { success: true, message: body?.message || 'Synced local data to MongoDB' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error syncing to MongoDB' };
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        error,
        refreshData,
        updateProfile,
        addProject,
        updateProject,
        deleteProject,
        addSkillCategory,
        updateSkillCategory,
        deleteSkillCategory,
        addService,
        updateService,
        deleteService,
        addExperience,
        updateExperience,
        deleteExperience,
        addEducation,
        updateEducation,
        deleteEducation,
        addCertification,
        updateCertification,
        deleteCertification,
        sendMessage,
        markMessageRead,
        deleteMessage,
        uploadImage,
        storageStatus,
        refreshStorageStatus,
        syncToMongo,
        resetAllData
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
