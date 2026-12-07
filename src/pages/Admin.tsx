import React, { useState, useRef } from 'react';
import { 
  FolderGit2, 
  Layers, 
  Briefcase, 
  GraduationCap, 
  User, 
  Mail, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  ExternalLink, 
  RotateCcw, 
  Save, 
  AlertCircle,
  Eye,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  Loader2,
  Link2,
  Award,
  Sparkles,
  Code2,
  Cpu,
  Globe,
  Rocket,
  ShieldCheck,
  Layout,
  Server,
  Database,
  Cloud,
  LogOut
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { apiUrl } from '../utils/apiUrl';
import { useAuth } from '../context/AuthContext';
import AdminAuthGate from '../components/AdminAuthGate';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectItem, ExperienceItem, EducationItem, CertificationItem, SkillCategory, SpecializedService } from '../types/portfolio';

const PRESET_COVERS = [
  { name: 'Actor System', url: '/api/media/actory.webp' },
  { name: 'Fuel Delivery', url: '/api/media/fuel delivery.webp' },
  { name: 'Food Delivery', url: '/api/media/delivery.webp' },
  { name: 'Bus Booking', url: '/api/media/bus booking.webp' },
  { name: 'Todo App', url: '/api/media/todoo.webp' },
  { name: 'Virtual Library', url: '/api/media/virtual library.jpg' },
  { name: 'Workspace', url: '/api/media/workspace.png' },
];

export default function Admin() {
  const { 
    data, 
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
    markMessageRead,
    deleteMessage,
    uploadImage,
    storageStatus,
    refreshStorageStatus,
    syncToMongo,
    resetAllData
  } = usePortfolio();

  const {
    isAuthenticated,
    admin,
    signOut
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'projects' | 'skills' | 'experience' | 'education' | 'messages'>('overview');
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [isSyncingMongo, setIsSyncingMongo] = useState(false);
  const [mongoSyncError, setMongoSyncError] = useState<string | null>(null);

  React.useEffect(() => {
    setProfileForm(data.profile);
    setTitlesInput(data.profile.titles.join(', '));
  }, [data.profile]);

  const showNotification = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // ─── Profile Form State ───
  const [profileForm, setProfileForm] = useState(data.profile);
  const [titlesInput, setTitlesInput] = useState(data.profile.titles.join(', '));
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUploadFile = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid image file (PNG, JPG, WEBP, GIF, SVG)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarError('Image size exceeds maximum limit of 10MB');
      return;
    }

    setAvatarError(null);
    setIsUploadingAvatar(true);
    try {
      const res = await uploadImage(file);
      if (res.success && res.url) {
        setProfileForm((prev) => ({ ...prev, avatar: res.url }));
        const saved = await updateProfile({ avatar: res.url });
        if (saved) {
          showNotification('Profile photo uploaded and saved to database!');
        } else {
          setAvatarError('Photo uploaded, but failed to save profile avatar in database.');
        }
      } else {
        setAvatarError(res.error || 'Failed to upload profile photo');
      }
    } catch (err: any) {
      setAvatarError(err?.message || 'Error uploading profile photo');
    } finally {
      setIsUploadingAvatar(false);
      if (avatarFileInputRef.current) {
        avatarFileInputRef.current.value = '';
      }
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      ...profileForm,
      titles: titlesInput.split(',').map(s => s.trim()).filter(Boolean)
    };
    await updateProfile(updated);
    showNotification('Profile updated successfully!');
  };

  // ─── Project Modal / Form State ───
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [showManualUrl, setShowManualUrl] = useState(false);
  const coverFileInputRef = useRef<HTMLInputElement>(null);

  const [projectForm, setProjectForm] = useState({
    title: '',
    desc: '',
    tags: '',
    image: '/api/media/actory.webp',
    github: '',
    live: '',
    featured: false
  });

  const handleCoverUploadFile = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WEBP, GIF, SVG)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image size exceeds maximum limit of 10MB');
      return;
    }

    setUploadError(null);
    setIsUploadingCover(true);
    try {
      const res = await uploadImage(file);
      if (res.success && res.url) {
        setProjectForm(prev => ({ ...prev, image: res.url! }));
        showNotification('Cover photo uploaded successfully!');
      } else {
        setUploadError(res.error || 'Failed to upload image to backend');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error occurred while uploading');
    } finally {
      setIsUploadingCover(false);
    }
  };

  const openNewProjectModal = () => {
    setEditingProject(null);
    setUploadError(null);
    setShowManualUrl(false);
    setProjectForm({
      title: '',
      desc: '',
      tags: 'React, Node.js, Python',
      image: '/api/media/actory.webp',
      github: '',
      live: '',
      featured: false
    });
    setIsProjectModalOpen(true);
  };

  const openEditProjectModal = (proj: ProjectItem) => {
    setEditingProject(proj);
    setUploadError(null);
    setShowManualUrl(false);
    setProjectForm({
      title: proj.title,
      desc: proj.desc,
      tags: proj.tags.join(', '),
      image: proj.image,
      github: proj.github || '',
      live: proj.live || '',
      featured: Boolean(proj.featured)
    });
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArr = projectForm.tags.split(',').map(t => t.trim()).filter(Boolean);
    if (editingProject) {
      await updateProject(editingProject.id, {
        title: projectForm.title,
        desc: projectForm.desc,
        tags: tagsArr,
        image: projectForm.image,
        github: projectForm.github,
        live: projectForm.live,
        featured: projectForm.featured
      });
      showNotification('Project updated!');
    } else {
      await addProject({
        title: projectForm.title,
        desc: projectForm.desc,
        tags: tagsArr,
        image: projectForm.image,
        github: projectForm.github,
        live: projectForm.live,
        featured: projectForm.featured
      });
      showNotification('Project added to backend!');
    }
    setIsProjectModalOpen(false);
  };

  // ─── Experience Modal State ───
  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [expForm, setExpForm] = useState({
    period: '',
    title: '',
    org: '',
    points: '',
    tags: ''
  });

  const openNewExpModal = () => {
    setEditingExp(null);
    setExpForm({ period: '01/2026 - Present', title: '', org: '', points: 'Completed projects.\nWorked on frontend and backend.', tags: 'Full Stack, React' });
    setIsExpModalOpen(true);
  };

  const openEditExpModal = (exp: ExperienceItem) => {
    setEditingExp(exp);
    setExpForm({
      period: exp.period,
      title: exp.title,
      org: exp.org,
      points: exp.points.join('\n'),
      tags: exp.tags.join(', ')
    });
    setIsExpModalOpen(true);
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    const pointsArr = expForm.points.split('\n').map(p => p.trim()).filter(Boolean);
    const tagsArr = expForm.tags.split(',').map(t => t.trim()).filter(Boolean);
    if (editingExp) {
      await updateExperience(editingExp.id, {
        period: expForm.period,
        title: expForm.title,
        org: expForm.org,
        points: pointsArr,
        tags: tagsArr
      });
      showNotification('Experience updated!');
    } else {
      await addExperience({
        period: expForm.period,
        title: expForm.title,
        org: expForm.org,
        points: pointsArr,
        tags: tagsArr
      });
      showNotification('Experience added!');
    }
    setIsExpModalOpen(false);
  };

  // ─── Education Modal State ───
  const [isEduModalOpen, setIsEduModalOpen] = useState(false);
  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null);
  const [eduForm, setEduForm] = useState({
    degree: '',
    institution: '',
    period: '',
    score: '',
    desc: '',
    highlights: ''
  });

  const openEditEdu = (edu: EducationItem) => {
    setEditingEdu(edu);
    setEduForm({
      degree: edu.degree,
      institution: edu.institution,
      period: edu.period,
      score: edu.score,
      desc: edu.desc,
      highlights: edu.highlights.join(', ')
    });
    setIsEduModalOpen(true);
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    const highArr = eduForm.highlights.split(',').map(h => h.trim()).filter(Boolean);
    if (editingEdu) {
      await updateEducation(editingEdu.id, {
        ...eduForm,
        highlights: highArr
      });
      showNotification('Education updated!');
    } else {
      await addEducation({
        ...eduForm,
        highlights: highArr
      });
      showNotification('Education added!');
    }
    setIsEduModalOpen(false);
  };

  // ─── Skill Category Modal State ───
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<SkillCategory | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    category: '',
    skills: '',
    icon: 'Layers'
  });
  const [newSkillInputs, setNewSkillInputs] = useState<Record<string, string>>({});

  const openNewCategoryModal = () => {
    setEditingCategory(null);
    setCategoryForm({
      category: '',
      skills: '',
      icon: 'Layers'
    });
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: SkillCategory) => {
    setEditingCategory(cat);
    setCategoryForm({
      category: cat.category,
      skills: cat.skills.join(', '),
      icon: cat.icon || 'Layers'
    });
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.category.trim()) return;
    const skillsArr = categoryForm.skills
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    if (editingCategory) {
      await updateSkillCategory(editingCategory.id, {
        category: categoryForm.category.trim(),
        skills: skillsArr,
        icon: categoryForm.icon
      });
      showNotification('Skill category updated!');
    } else {
      await addSkillCategory({
        category: categoryForm.category.trim(),
        skills: skillsArr,
        icon: categoryForm.icon
      });
      showNotification('New skill category created!');
    }
    setIsCategoryModalOpen(false);
  };

  const handleQuickAddSkill = async (catId: string) => {
    const skillName = newSkillInputs[catId]?.trim();
    if (!skillName) return;
    const cat = data.skillCategories.find(c => c.id === catId);
    if (!cat) return;
    await updateSkillCategory(catId, {
      skills: [...cat.skills, skillName]
    });
    setNewSkillInputs(prev => ({ ...prev, [catId]: '' }));
    showNotification(`Added "${skillName}" to ${cat.category}`);
  };

  // ─── Specialized Service Modal State ───
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<SpecializedService | null>(null);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    desc: '',
    icon: 'Rocket'
  });

  const openNewServiceModal = () => {
    setEditingService(null);
    setServiceForm({
      title: '',
      desc: '',
      icon: 'Rocket'
    });
    setIsServiceModalOpen(true);
  };

  const openEditServiceModal = (srv: SpecializedService) => {
    setEditingService(srv);
    setServiceForm({
      title: srv.title,
      desc: srv.desc,
      icon: srv.icon || 'Rocket'
    });
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.title.trim()) return;

    if (editingService) {
      await updateService(editingService.id, {
        title: serviceForm.title.trim(),
        desc: serviceForm.desc.trim(),
        icon: serviceForm.icon
      });
      showNotification('Service updated!');
    } else {
      await addService({
        title: serviceForm.title.trim(),
        desc: serviceForm.desc.trim(),
        icon: serviceForm.icon
      });
      showNotification('Specialized service added!');
    }
    setIsServiceModalOpen(false);
  };

  // ─── Certification Modal State ───
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [certForm, setCertForm] = useState({
    title: '',
    level: '',
    icon: 'Award'
  });

  const openNewCertModal = () => {
    setEditingCert(null);
    setCertForm({
      title: '',
      level: '',
      icon: 'Award'
    });
    setIsCertModalOpen(true);
  };

  const openEditCertModal = (cert: CertificationItem) => {
    setEditingCert(cert);
    setCertForm({
      title: cert.title,
      level: cert.level,
      icon: cert.icon || 'Award'
    });
    setIsCertModalOpen(true);
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.title.trim()) return;

    if (editingCert) {
      await updateCertification(editingCert.id, {
        title: certForm.title.trim(),
        level: certForm.level.trim() || 'Certified',
        icon: certForm.icon
      });
      showNotification('Certification updated!');
    } else {
      await addCertification({
        title: certForm.title.trim(),
        level: certForm.level.trim() || 'Certified',
        icon: certForm.icon
      });
      showNotification('Certification added!');
    }
    setIsCertModalOpen(false);
  };

  if (!isAuthenticated) {
    return <AdminAuthGate />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pt-24 pb-20 px-4 sm:px-8">
      {/* Toast Notification */}
      <AnimatePresence>
        {successToast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl font-medium text-sm"
          >
            <CheckCircle2 size={18} />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
                API
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Portfolio Backend & CRUD Control</h1>
                <p className="text-slate-400 text-sm mt-0.5">Manage live data, REST endpoints, and visitor messages across all portfolio sections</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {admin && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-white">{admin.name}</span>
                <span className="text-slate-400">({admin.email})</span>
              </div>
            )}
            <button
              onClick={async () => {
                if (window.confirm('Reset all portfolio data back to defaults?')) {
                  await resetAllData();
                  showNotification('Reset completed!');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-xl transition border border-slate-700 cursor-pointer"
              title="Reset data back to seed"
            >
              <RotateCcw size={14} />
              Reset Defaults
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition shadow-lg shadow-blue-500/20"
            >
              <Eye size={14} />
              View Live Site
            </Link>
            <button
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-300 bg-rose-950/50 hover:bg-rose-900/60 hover:text-white rounded-xl transition border border-rose-800/60 cursor-pointer"
              title="Sign Out of Admin Portal"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto gap-2 py-6 scrollbar-none border-b border-slate-800/80">
          {[
            { id: 'overview', label: 'Overview', icon: <Layers size={16} /> },
            { id: 'profile', label: 'Profile & About', icon: <User size={16} /> },
            { id: 'projects', label: `Projects (${data.projects.length})`, icon: <FolderGit2 size={16} /> },
            { id: 'skills', label: 'Skills & Services', icon: <Layers size={16} /> },
            { id: 'experience', label: `Experience (${data.experiences.length})`, icon: <Briefcase size={16} /> },
            { id: 'education', label: 'Education & Certs', icon: <GraduationCap size={16} /> },
            { id: 'messages', label: `Inquiries (${data.messages?.length || 0})`, icon: <Mail size={16} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="py-8">
          {/* ─── OVERVIEW TAB ─── */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-800/70 border border-slate-700/60 p-5 rounded-2xl">
                  <span className="text-slate-400 text-xs uppercase font-bold tracking-wider">Total Projects</span>
                  <div className="text-3xl font-extrabold text-white mt-1">{data.projects.length}</div>
                  <span className="text-blue-400 text-xs mt-2 block">CRUD endpoints live</span>
                </div>
                <div className="bg-slate-800/70 border border-slate-700/60 p-5 rounded-2xl">
                  <span className="text-slate-400 text-xs uppercase font-bold tracking-wider">Internships</span>
                  <div className="text-3xl font-extrabold text-white mt-1">{data.experiences.length}</div>
                  <span className="text-blue-400 text-xs mt-2 block">Work timeline</span>
                </div>
                <div className="bg-slate-800/70 border border-slate-700/60 p-5 rounded-2xl">
                  <span className="text-slate-400 text-xs uppercase font-bold tracking-wider">Skill Categories</span>
                  <div className="text-3xl font-extrabold text-white mt-1">{data.skillCategories.length}</div>
                  <span className="text-blue-400 text-xs mt-2 block">Categorized tags</span>
                </div>
                <div className="bg-slate-800/70 border border-slate-700/60 p-5 rounded-2xl">
                  <span className="text-slate-400 text-xs uppercase font-bold tracking-wider">Contact Inquiries</span>
                  <div className="text-3xl font-extrabold text-white mt-1">{data.messages?.length || 0}</div>
                  <span className="text-blue-400 text-xs mt-2 block">Stored in backend</span>
                </div>
              </div>

              {/* MongoDB Database Status & Sync */}
              <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <Database size={18} className={storageStatus?.connected ? 'text-emerald-400' : 'text-amber-400'} />
                    <h3 className="text-lg font-bold text-white">Database Storage</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        storageStatus?.connected
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {storageStatus?.connected
                        ? `MongoDB Connected (${storageStatus.dbName || 'portfolio'})`
                        : 'Local JSON Fallback'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {storageStatus?.connected
                      ? 'Portfolio data, resume, and uploaded assets are persisted in MongoDB.'
                      : storageStatus?.uriConfigured
                        ? `MongoDB URI is set, but connection failed${storageStatus.lastError ? `: ${storageStatus.lastError}` : '.'}`
                        : 'Set MONGODB_URI in .env and restart the server to connect to MongoDB Atlas.'}
                  </p>
                  {mongoSyncError && (
                    <p className="text-xs text-rose-400 pt-1">{mongoSyncError}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => refreshStorageStatus()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-900/80 hover:bg-slate-700 hover:text-white rounded-xl transition border border-slate-700 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    Refresh Status
                  </button>
                  <button
                    disabled={isSyncingMongo || !storageStatus?.connected}
                    onClick={async () => {
                      setMongoSyncError(null);
                      setIsSyncingMongo(true);
                      const result = await syncToMongo();
                      setIsSyncingMongo(false);
                      if (result.success) {
                        showNotification(result.message || 'Synced local data to MongoDB!');
                      } else {
                        setMongoSyncError(result.error || 'Failed to sync to MongoDB');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition shadow-lg shadow-emerald-600/20 cursor-pointer"
                  >
                    {isSyncingMongo ? <Loader2 size={14} className="animate-spin" /> : <Cloud size={14} />}
                    Sync Local Data to MongoDB
                  </button>
                </div>
              </div>

              {/* REST API Endpoints Reference Box */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active RESTful Endpoints
                </h3>
                <p className="text-xs text-slate-400 mb-4">You can test or call these endpoints directly with fetch, Postman, or cURL:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-emerald-400">GET /api/portfolio</span>
                    <span className="text-slate-500">Full portfolio payload</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-blue-400">GET/PUT /api/profile</span>
                    <span className="text-slate-500">Bio, stats & contact info</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-purple-400">GET/POST/PUT/DEL /api/projects</span>
                    <span className="text-slate-500">Complete projects CRUD</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-amber-400">GET/POST/PUT/DEL /api/skills</span>
                    <span className="text-slate-500">Skills & services CRUD</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-cyan-400">GET/POST/PUT/DEL /api/experience</span>
                    <span className="text-slate-500">Work experience records</span>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                    <span className="text-rose-400">GET/POST/DEL /api/messages</span>
                    <span className="text-slate-500">Contact form messages</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  onClick={openNewProjectModal}
                  className="p-5 bg-gradient-to-br from-blue-900/40 to-slate-800 border border-blue-500/30 rounded-2xl text-left hover:border-blue-400 transition group"
                >
                  <Plus className="text-blue-400 mb-2 group-hover:scale-110 transition" size={22} />
                  <h4 className="font-bold text-white text-base">Add New Project</h4>
                  <p className="text-xs text-slate-400 mt-1">Post a new project with tags, links, and cover</p>
                </button>
                <button
                  onClick={openNewCategoryModal}
                  className="p-5 bg-gradient-to-br from-emerald-900/40 to-slate-800 border border-emerald-500/30 rounded-2xl text-left hover:border-emerald-400 transition group"
                >
                  <Plus className="text-emerald-400 mb-2 group-hover:scale-110 transition" size={22} />
                  <h4 className="font-bold text-white text-base">Add Skill Category</h4>
                  <p className="text-xs text-slate-400 mt-1">Create tech stack groups with skill badges</p>
                </button>
                <button
                  onClick={openNewServiceModal}
                  className="p-5 bg-gradient-to-br from-amber-900/40 to-slate-800 border border-amber-500/30 rounded-2xl text-left hover:border-amber-400 transition group"
                >
                  <Plus className="text-amber-400 mb-2 group-hover:scale-110 transition" size={22} />
                  <h4 className="font-bold text-white text-base">Add Specialized Service</h4>
                  <p className="text-xs text-slate-400 mt-1">Add offering cards in Skills & Services</p>
                </button>
                <button
                  onClick={openNewExpModal}
                  className="p-5 bg-gradient-to-br from-indigo-900/40 to-slate-800 border border-indigo-500/30 rounded-2xl text-left hover:border-indigo-400 transition group"
                >
                  <Plus className="text-indigo-400 mb-2 group-hover:scale-110 transition" size={22} />
                  <h4 className="font-bold text-white text-base">Add Experience</h4>
                  <p className="text-xs text-slate-400 mt-1">Add an internship or work history role</p>
                </button>
                <button
                  onClick={openNewCertModal}
                  className="p-5 bg-gradient-to-br from-cyan-900/40 to-slate-800 border border-cyan-500/30 rounded-2xl text-left hover:border-cyan-400 transition group"
                >
                  <Plus className="text-cyan-400 mb-2 group-hover:scale-110 transition" size={22} />
                  <h4 className="font-bold text-white text-base">Add Certification</h4>
                  <p className="text-xs text-slate-400 mt-1">Record a credential, course, or award</p>
                </button>
                <button
                  onClick={() => setActiveTab('messages')}
                  className="p-5 bg-gradient-to-br from-purple-900/40 to-slate-800 border border-purple-500/30 rounded-2xl text-left hover:border-purple-400 transition group"
                >
                  <Mail className="text-purple-400 mb-2 group-hover:scale-110 transition" size={22} />
                  <h4 className="font-bold text-white text-base">Check Inquiries</h4>
                  <p className="text-xs text-slate-400 mt-1">{data.messages?.length || 0} messages stored in backend</p>
                </button>
              </div>
            </div>
          )}

          {/* ─── PROFILE & ABOUT TAB ─── */}
          {activeTab === 'profile' && (
            <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-white mb-1">Edit Profile & Hero Section</h2>
              <p className="text-xs text-slate-400 mb-6">Updates are persisted directly into the backend store and shown live on the homepage.</p>

              <form onSubmit={handleProfileSave} className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-4 bg-slate-900/70 border border-slate-700/70 rounded-2xl">
                  <img
                    src={apiUrl(profileForm.avatar || '/api/media/photo.jpeg')}
                    alt={profileForm.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = apiUrl('/api/media/photo.jpeg');
                    }}
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-700 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Profile Photo</label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        ref={avatarFileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAvatarUploadFile(file);
                        }}
                      />
                      <button
                        type="button"
                        disabled={isUploadingAvatar}
                        onClick={() => avatarFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl transition cursor-pointer"
                      >
                        {isUploadingAvatar ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                        {isUploadingAvatar ? 'Uploading...' : 'Upload New Photo'}
                      </button>
                      <button
                        type="button"
                        disabled={isUploadingAvatar}
                        onClick={async () => {
                          setAvatarError(null);
                          const defaultUrl = '/api/media/photo.jpeg';
                          setProfileForm((prev) => ({ ...prev, avatar: defaultUrl }));
                          await updateProfile({ avatar: defaultUrl });
                          showNotification('Profile photo reset to default!');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-xl transition border border-slate-700 cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        Reset Default
                      </button>
                      <input
                        type="text"
                        value={profileForm.avatar || '/api/media/photo.jpeg'}
                        onChange={e => setProfileForm({ ...profileForm, avatar: e.target.value })}
                        placeholder="/api/media/photo.jpeg"
                        className="flex-1 min-w-[200px] bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    {avatarError && (
                      <p className="text-xs text-rose-400">{avatarError}</p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      Uploading a new photo saves it directly to MongoDB and updates your live homepage avatar.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Location</label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={e => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Hero Typing Words (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={titlesInput}
                    onChange={e => setTitlesInput(e.target.value)}
                    placeholder="Full Stack Developer, AI/ML Engineer, Python Specialist"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">These words cycle automatically in the hero typewriter effect</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Bio & Introduction</label>
                  <textarea
                    rows={4}
                    value={profileForm.bio}
                    onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Contact Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">GitHub URL</label>
                    <input
                      type="text"
                      value={profileForm.github}
                      onChange={e => setProfileForm({ ...profileForm, github: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">LinkedIn URL</label>
                    <input
                      type="text"
                      value={profileForm.linkedin}
                      onChange={e => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-slate-700/60">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Resume Path / URL</label>
                    <input
                      type="text"
                      value={profileForm.resumeUrl}
                      onChange={e => setProfileForm({ ...profileForm, resumeUrl: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">CGPA Display</label>
                    <input
                      type="text"
                      value={profileForm.stats.cgpa}
                      onChange={e => setProfileForm({ ...profileForm, stats: { ...profileForm.stats, cgpa: e.target.value } })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition shadow-lg shadow-blue-600/30"
                  >
                    <Save size={16} />
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ─── PROJECTS CRUD TAB ─── */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Projects Management</h2>
                  <p className="text-xs text-slate-400">Perform CREATE, READ, UPDATE, and DELETE operations on projects</p>
                </div>
                <button
                  onClick={openNewProjectModal}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition"
                >
                  <Plus size={16} />
                  Add Project
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {data.projects.map((proj) => (
                  <div key={proj.id} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={apiUrl(proj.image)}
                            alt={proj.title}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = apiUrl('/api/media/actory.webp');
                            }}
                          />
                          <div>
                            <h3 className="font-bold text-white text-base leading-snug">{proj.title}</h3>
                            <span className="text-xs text-slate-400 font-mono">ID: {proj.id}</span>
                          </div>
                        </div>
                        {proj.featured && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Featured
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-3 mb-4 leading-relaxed">{proj.desc}</p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {proj.tags.map(tag => (
                          <span key={tag} className="text-[11px] bg-slate-900 border border-slate-700 text-slate-300 px-2 py-0.5 rounded-md">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs">
                      <div className="flex gap-3 text-slate-400">
                        {proj.github && (
                          <a href={proj.github} target="_blank" rel="noreferrer" className="hover:text-white flex items-center gap-1">
                            GitHub <ExternalLink size={12} />
                          </a>
                        )}
                        {proj.live && (
                          <a href={proj.live} target="_blank" rel="noreferrer" className="hover:text-blue-400 flex items-center gap-1">
                            Live Demo <ExternalLink size={12} />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditProjectModal(proj)}
                          className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition"
                          title="Edit Project"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={async () => {
                            if (window.confirm(`Delete "${proj.title}"?`)) {
                              await deleteProject(proj.id);
                              showNotification('Project deleted');
                            }
                          }}
                          className="p-1.5 hover:bg-rose-900/40 rounded-lg text-slate-400 hover:text-rose-400 transition"
                          title="Delete Project"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── SKILLS & SERVICES TAB ─── */}
          {activeTab === 'skills' && (
            <div className="space-y-8">
              {/* Skill Categories */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-white">Skill Categories</h2>
                    <p className="text-xs text-slate-400">Manage technical stack groups and skill badges</p>
                  </div>
                  <button
                    onClick={openNewCategoryModal}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition self-start sm:self-auto shadow-md shadow-blue-600/20"
                  >
                    <Plus size={16} /> Add Skill Category
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {data.skillCategories.map(cat => (
                    <div key={cat.id} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                              <Layers size={16} />
                            </div>
                            <div>
                              <h3 className="font-bold text-white text-base leading-snug">{cat.category}</h3>
                              <span className="text-[11px] text-slate-500 font-mono">ID: {cat.id}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => openEditCategoryModal(cat)}
                              className="p-1.5 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition"
                              title="Edit Category & Skills"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm(`Delete category "${cat.category}" and its skills?`)) {
                                  await deleteSkillCategory(cat.id);
                                  showNotification('Category deleted');
                                }
                              }}
                              className="p-1.5 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 rounded-lg transition"
                              title="Delete Category"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 my-3">
                          {cat.skills.length === 0 ? (
                            <span className="text-xs text-slate-500 italic">No skills listed yet</span>
                          ) : (
                            cat.skills.map((skill, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1.5 bg-slate-900 text-slate-300 text-xs px-2.5 py-1 rounded-lg border border-slate-700/80">
                                {skill}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const newSkills = cat.skills.filter((_, i) => i !== idx);
                                    await updateSkillCategory(cat.id, { skills: newSkills });
                                  }}
                                  className="text-slate-500 hover:text-rose-400 transition"
                                  title={`Remove ${skill}`}
                                >
                                  &times;
                                </button>
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Quick Prompt-Free Inline Add Skill Input */}
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-700/60">
                        <input
                          type="text"
                          placeholder="Type skill name and press Enter..."
                          value={newSkillInputs[cat.id] || ''}
                          onChange={e => setNewSkillInputs(prev => ({ ...prev, [cat.id]: e.target.value }))}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleQuickAddSkill(cat.id);
                            }
                          }}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleQuickAddSkill(cat.id)}
                          className="px-3 py-1.5 bg-slate-700 hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition shrink-0 flex items-center gap-1"
                        >
                          <Plus size={13} /> Add
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Specialized Services */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-white">Specialized Services</h2>
                    <p className="text-xs text-slate-400">Offerings shown in the Skills section cards</p>
                  </div>
                  <button
                    onClick={openNewServiceModal}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition self-start sm:self-auto shadow-md shadow-blue-600/20"
                  >
                    <Plus size={16} /> Add Service
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.services.map(srv => (
                    <div key={srv.id} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
                              <Rocket size={18} />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-base leading-snug">{srv.title}</h4>
                              <span className="text-[10px] text-slate-500 font-mono">Icon: {srv.icon || 'Rocket'}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditServiceModal(srv)}
                              className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition"
                              title="Edit Service"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm(`Delete service "${srv.title}"?`)) {
                                  await deleteService(srv.id);
                                  showNotification('Service deleted');
                                }
                              }}
                              className="p-1.5 hover:bg-rose-900/40 rounded-lg text-slate-400 hover:text-rose-400 transition"
                              title="Delete Service"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 mt-2 leading-relaxed">{srv.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── EXPERIENCE CRUD TAB ─── */}
          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Experience & Internships</h2>
                  <p className="text-xs text-slate-400">Manage work history, bullet achievements, and company details</p>
                </div>
                <button
                  onClick={openNewExpModal}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition"
                >
                  <Plus size={16} />
                  Add Experience
                </button>
              </div>

              <div className="space-y-4">
                {data.experiences.map(exp => (
                  <div key={exp.id} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-white">{exp.title}</h3>
                        <p className="text-blue-400 text-sm font-semibold">{exp.org}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs bg-slate-900 text-slate-300 px-3 py-1 rounded-full border border-slate-700">
                          {exp.period}
                        </span>
                        <button
                          onClick={() => openEditExpModal(exp)}
                          className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={async () => {
                            if (window.confirm(`Delete experience at "${exp.org}"?`)) {
                              await deleteExperience(exp.id);
                              showNotification('Experience deleted');
                            }
                          }}
                          className="p-1.5 hover:bg-rose-900/40 rounded-lg text-slate-400 hover:text-rose-400 transition"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <ul className="space-y-1.5 mb-4 text-xs text-slate-300 list-disc list-inside">
                      {exp.points.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5">
                      {exp.tags.map(t => (
                        <span key={t} className="text-[11px] bg-slate-900 border border-slate-700/80 text-slate-400 px-2 py-0.5 rounded-md">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── EDUCATION & CERTS TAB ─── */}
          {activeTab === 'education' && (
            <div className="space-y-8">
              {/* Degrees */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white">Degrees & Academics</h2>
                    <p className="text-xs text-slate-400">Formal technical qualifications</p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingEdu(null);
                      setEduForm({ degree: '', institution: '', period: '', score: '', desc: '', highlights: '' });
                      setIsEduModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition"
                  >
                    <Plus size={14} /> Add Degree
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {data.education.map(edu => (
                    <div key={edu.id} className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <h3 className="font-bold text-white text-base leading-snug">{edu.degree}</h3>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditEdu(edu)} className="p-1 hover:bg-slate-700 rounded text-slate-300">
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm(`Delete ${edu.degree}?`)) {
                                  await deleteEducation(edu.id);
                                  showNotification('Education record removed');
                                }
                              }}
                              className="p-1 hover:bg-rose-900/40 rounded text-rose-400"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <p className="text-blue-400 text-xs font-semibold">{edu.institution}</p>
                        <p className="text-slate-400 text-xs mt-0.5">{edu.period} • {edu.score}</p>
                        <p className="text-slate-300 text-xs mt-3 leading-relaxed">{edu.desc}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-slate-700/60">
                        {edu.highlights.map(h => (
                          <span key={h} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-white">Certifications</h2>
                    <p className="text-xs text-slate-400">Professional credentials and verified learning achievements</p>
                  </div>
                  <button
                    onClick={openNewCertModal}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition self-start sm:self-auto shadow-md shadow-blue-600/20"
                  >
                    <Plus size={16} /> Add Certification
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.certifications.map(cert => (
                    <div key={cert.id} className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                          <Award size={18} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm leading-snug">{cert.title}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{cert.level}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditCertModal(cert)}
                          className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition"
                          title="Edit Certification"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={async () => {
                            if (window.confirm(`Delete certification "${cert.title}"?`)) {
                              await deleteCertification(cert.id);
                              showNotification('Certification deleted');
                            }
                          }}
                          className="p-1.5 hover:bg-rose-900/40 rounded-lg text-slate-400 hover:text-rose-400 transition"
                          title="Delete Certification"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── MESSAGES / INQUIRIES TAB ─── */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Contact Form Inquiries</h2>
                  <p className="text-xs text-slate-400">All submissions sent through the contact form are stored in the backend</p>
                </div>
              </div>

              {(!data.messages || data.messages.length === 0) ? (
                <div className="text-center py-12 bg-slate-800/40 border border-slate-800 rounded-3xl">
                  <Mail className="mx-auto text-slate-500 mb-3" size={36} />
                  <p className="text-slate-300 font-medium">No messages yet</p>
                  <p className="text-xs text-slate-500 mt-1">When someone sends a message via the Contact section, it will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {data.messages.map(msg => (
                    <div 
                      key={msg.id} 
                      className={`p-6 rounded-2xl border transition ${
                        msg.read 
                          ? 'bg-slate-800/40 border-slate-800 text-slate-300' 
                          : 'bg-slate-800/90 border-blue-500/40 text-white shadow-lg shadow-blue-500/5'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-base">{msg.name}</h3>
                            {!msg.read && (
                              <span className="bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                New
                              </span>
                            )}
                          </div>
                          <a href={`mailto:${msg.email}`} className="text-xs text-blue-400 hover:underline">
                            {msg.email}
                          </a>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-sm text-slate-200 bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 mb-4 whitespace-pre-wrap leading-relaxed">
                        {msg.message}
                      </p>

                      <div className="flex items-center justify-between pt-2 text-xs">
                        <a
                          href={`mailto:${msg.email}?subject=Reply to your inquiry regarding Tony Joy Portfolio`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition"
                        >
                          <Mail size={13} />
                          Reply via Email
                        </a>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => markMessageRead(msg.id, !msg.read)}
                            className="px-3 py-1.5 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                          >
                            {msg.read ? 'Mark as Unread' : 'Mark as Read'}
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm('Delete this message?')) {
                                await deleteMessage(msg.id);
                                showNotification('Message deleted');
                              }
                            }}
                            className="p-1.5 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 rounded-lg transition"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ─── PROJECT MODAL ─── */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingProject ? 'Edit Project' : 'Create New Project'}
                </h3>
                <button
                  onClick={() => setIsProjectModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveProject} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={e => setProjectForm({ ...projectForm, title: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. AI Speech Analyzer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={projectForm.desc}
                    onChange={e => setProjectForm({ ...projectForm, desc: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Describe what you built, architecture, models, or key features..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={projectForm.tags}
                    onChange={e => setProjectForm({ ...projectForm, tags: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Python, PyTorch, React, Node.js"
                  />
                </div>

                {/* ─── COVER PHOTO UPLOADER ─── */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Project Cover Photo
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowManualUrl(!showManualUrl)}
                      className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium transition"
                    >
                      <Link2 size={13} />
                      {showManualUrl ? 'Hide URL input' : 'Enter URL / path manually'}
                    </button>
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={coverFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleCoverUploadFile(file);
                      e.target.value = '';
                    }}
                  />

                  {/* Current Image Preview & Actions */}
                  {projectForm.image ? (
                    <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-900/90 group">
                      <div className="aspect-[16/9] max-h-52 w-full overflow-hidden bg-slate-950 flex items-center justify-center">
                        <img
                          src={apiUrl(projectForm.image)}
                          alt="Project Cover Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = apiUrl('/api/media/actory.webp');
                          }}
                        />
                      </div>

                      {/* Top Overlay Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                        <span className="bg-black/75 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-md border border-white/10 flex items-center gap-1.5 shadow-md">
                          <ImageIcon size={12} className="text-blue-400" />
                          Cover Photo Active
                        </span>
                        <div className="pointer-events-auto flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => coverFileInputRef.current?.click()}
                            disabled={isUploadingCover}
                            className="bg-blue-600/90 hover:bg-blue-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg backdrop-blur-md shadow-lg transition flex items-center gap-1.5"
                          >
                            <Upload size={13} />
                            Change Photo
                          </button>
                          <button
                            type="button"
                            onClick={() => setProjectForm(prev => ({ ...prev, image: '' }))}
                            className="bg-rose-900/80 hover:bg-rose-800 text-rose-200 text-xs px-2.5 py-1.5 rounded-lg backdrop-blur-md shadow-lg transition flex items-center"
                            title="Remove Cover Photo"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Bottom Path Display */}
                      <div className="px-3.5 py-2 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="truncate max-w-[340px] font-mono">{projectForm.image}</span>
                        <span className="text-slate-500 shrink-0">16:9 ratio recommended</span>
                      </div>
                    </div>
                  ) : (
                    /* Dropzone when no image is selected */
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingCover(true);
                      }}
                      onDragLeave={() => setIsDraggingCover(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingCover(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleCoverUploadFile(file);
                      }}
                      onClick={() => !isUploadingCover && coverFileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                        isDraggingCover
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-slate-700 hover:border-slate-500 bg-slate-900/50 hover:bg-slate-900/80'
                      }`}
                    >
                      {isUploadingCover ? (
                        <div className="py-4 flex flex-col items-center gap-2">
                          <Loader2 size={32} className="text-blue-400 animate-spin" />
                          <p className="text-sm font-medium text-white">Uploading cover image to backend...</p>
                          <p className="text-xs text-slate-400">Saving file to /public/uploads</p>
                        </div>
                      ) : (
                        <div className="py-3 flex flex-col items-center gap-2">
                          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                            <Upload size={22} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              Upload project cover photo
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Drag and drop an image here, or <span className="text-blue-400 underline">browse files</span>
                            </p>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-1">
                            PNG, JPG, WEBP, GIF, SVG (up to 10MB)
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Drag-and-drop replacement zone below current preview */}
                  {projectForm.image && (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingCover(true);
                      }}
                      onDragLeave={() => setIsDraggingCover(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingCover(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleCoverUploadFile(file);
                      }}
                      onClick={() => !isUploadingCover && coverFileInputRef.current?.click()}
                      className={`border border-dashed rounded-xl px-4 py-3 flex items-center justify-between text-xs transition cursor-pointer ${
                        isDraggingCover
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/40 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {isUploadingCover ? (
                          <Loader2 size={16} className="text-blue-400 animate-spin" />
                        ) : (
                          <Upload size={16} className="text-blue-400" />
                        )}
                        <span>
                          {isUploadingCover ? 'Uploading...' : 'Drop a new image here or click to replace from device'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">Max 10MB</span>
                    </div>
                  )}

                  {/* Upload Error Alert */}
                  {uploadError && (
                    <div className="flex items-center gap-2 p-3 bg-rose-950/60 border border-rose-800/80 rounded-xl text-rose-300 text-xs">
                      <AlertCircle size={15} className="shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {/* Preset Covers Selector */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Or choose from portfolio demo covers
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                      {PRESET_COVERS.map(preset => {
                        const isSelected = projectForm.image === preset.url;
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setProjectForm(prev => ({ ...prev, image: preset.url }))}
                            className={`group relative rounded-lg overflow-hidden border transition text-left flex flex-col ${
                              isSelected
                                ? 'border-blue-500 ring-2 ring-blue-500/40'
                                : 'border-slate-700 hover:border-slate-500 opacity-70 hover:opacity-100'
                            }`}
                            title={preset.name}
                          >
                            <img
                              src={preset.url}
                              alt={preset.name}
                              className="w-full h-12 object-cover"
                            />
                            <span className="text-[9px] text-slate-300 px-1 py-0.5 truncate bg-slate-900/90 w-full text-center">
                              {preset.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Manual URL / Path Input (optional toggle) */}
                  {showManualUrl && (
                    <div className="pt-2">
                      <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                        Manual Image URL or Static Path
                      </label>
                      <input
                        type="text"
                        value={projectForm.image}
                        onChange={e => setProjectForm({ ...projectForm, image: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
                        placeholder="https://images.unsplash.com/... or /uploads/..."
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">GitHub URL</label>
                    <input
                      type="text"
                      value={projectForm.github}
                      onChange={e => setProjectForm({ ...projectForm, github: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                      placeholder="https://github.com/..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Live Demo URL</label>
                    <input
                      type="text"
                      value={projectForm.live}
                      onChange={e => setProjectForm({ ...projectForm, live: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                      placeholder="https://myproject.com"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="featuredProj"
                    checked={projectForm.featured}
                    onChange={e => setProjectForm({ ...projectForm, featured: e.target.checked })}
                    className="rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-0"
                  />
                  <label htmlFor="featuredProj" className="text-xs text-slate-300 font-medium cursor-pointer">
                    Highlight as Featured Project
                  </label>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsProjectModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── EXPERIENCE MODAL ─── */}
      <AnimatePresence>
        {isExpModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingExp ? 'Edit Experience' : 'Add Experience'}
                </h3>
                <button onClick={() => setIsExpModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveExp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Role Title</label>
                  <input
                    type="text"
                    required
                    value={expForm.title}
                    onChange={e => setExpForm({ ...expForm, title: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. AI/ML Engineering Intern"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Company / Organization</label>
                    <input
                      type="text"
                      required
                      value={expForm.org}
                      onChange={e => setExpForm({ ...expForm, org: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                      placeholder="Company Name, City"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Period</label>
                    <input
                      type="text"
                      required
                      value={expForm.period}
                      onChange={e => setExpForm({ ...expForm, period: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                      placeholder="01/2026 - 04/2026"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Key Contributions (one line per bullet)</label>
                  <textarea
                    rows={4}
                    required
                    value={expForm.points}
                    onChange={e => setExpForm({ ...expForm, points: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Built and deployed web applications...\nWorked on machine learning pipelines..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Skill Badges (comma-separated)</label>
                  <input
                    type="text"
                    value={expForm.tags}
                    onChange={e => setExpForm({ ...expForm, tags: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Next.js, Python, AWS, Docker"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-6">
                  <button type="button" onClick={() => setIsExpModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition">
                    Save Experience
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── EDUCATION MODAL ─── */}
      <AnimatePresence>
        {isEduModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <h3 className="text-xl font-bold text-white">
                  {editingEdu ? 'Edit Degree' : 'Add Degree'}
                </h3>
                <button onClick={() => setIsEduModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveEdu} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Degree Title</label>
                  <input
                    type="text"
                    required
                    value={eduForm.degree}
                    onChange={e => setEduForm({ ...eduForm, degree: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Master of Computer Applications (MCA)"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Institution</label>
                  <input
                    type="text"
                    required
                    value={eduForm.institution}
                    onChange={e => setEduForm({ ...eduForm, institution: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="College / University Name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Period</label>
                    <input
                      type="text"
                      required
                      value={eduForm.period}
                      onChange={e => setEduForm({ ...eduForm, period: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                      placeholder="2024 - 2026"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Score / CGPA</label>
                    <input
                      type="text"
                      value={eduForm.score}
                      onChange={e => setEduForm({ ...eduForm, score: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                      placeholder="CGPA: 8.01"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={eduForm.desc}
                    onChange={e => setEduForm({ ...eduForm, desc: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Coursework focus and achievements..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Badges / Highlights (comma-separated)</label>
                  <input
                    type="text"
                    value={eduForm.highlights}
                    onChange={e => setEduForm({ ...eduForm, highlights: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="Current CGPA: 8.01, AI/ML Track"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-6">
                  <button type="button" onClick={() => setIsEduModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition">
                    Save Education
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── SKILL CATEGORY MODAL ─── */}
      <AnimatePresence>
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                    <Layers size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {editingCategory ? 'Edit Skill Category' : 'Create Skill Category'}
                    </h3>
                    <p className="text-xs text-slate-400">Define a group of related skills and tools</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveCategory} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Category Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryForm.category}
                    onChange={e => setCategoryForm({ ...categoryForm, category: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Mobile Development, Cloud Infrastructure, AI & NLP"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Skills (comma-separated list)
                  </label>
                  <textarea
                    rows={3}
                    value={categoryForm.skills}
                    onChange={e => setCategoryForm({ ...categoryForm, skills: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 leading-relaxed"
                    placeholder="e.g. Flutter, React Native, Swift, Kotlin, Dart"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Separate skills by commas; you can also add/remove skills on the category card anytime.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Category Icon Style
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {[
                      { name: 'Layers', icon: <Layers size={18} /> },
                      { name: 'Cpu', icon: <Cpu size={18} /> },
                      { name: 'Database', icon: <Database size={18} /> },
                      { name: 'Cloud', icon: <Cloud size={18} /> },
                      { name: 'Globe', icon: <Globe size={18} /> },
                      { name: 'Server', icon: <Server size={18} /> },
                      { name: 'Code2', icon: <Code2 size={18} /> },
                      { name: 'Sparkles', icon: <Sparkles size={18} /> },
                    ].map(item => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setCategoryForm(prev => ({ ...prev, icon: item.name }))}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition ${
                          categoryForm.icon === item.name
                            ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/30'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
                        }`}
                        title={item.name}
                      >
                        {item.icon}
                        <span className="text-[10px] mt-1 font-mono">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-blue-600/30"
                  >
                    {editingCategory ? 'Update Category' : 'Create Category'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── SPECIALIZED SERVICE MODAL ─── */}
      <AnimatePresence>
        {isServiceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                    <Rocket size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {editingService ? 'Edit Specialized Service' : 'Add Specialized Service'}
                    </h3>
                    <p className="text-xs text-slate-400">Highlight a core technical capability or offering</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsServiceModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveService} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Service Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.title}
                    onChange={e => setServiceForm({ ...serviceForm, title: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. AI-Powered Web Applications"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Description <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={serviceForm.desc}
                    onChange={e => setServiceForm({ ...serviceForm, desc: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 leading-relaxed"
                    placeholder="e.g. Building web applications that combine practical AI models with user-friendly interfaces and production-ready workflows."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Service Icon
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {[
                      { name: 'Rocket', icon: <Rocket size={18} /> },
                      { name: 'Globe', icon: <Globe size={18} /> },
                      { name: 'Layout', icon: <Layout size={18} /> },
                      { name: 'Server', icon: <Server size={18} /> },
                      { name: 'Cpu', icon: <Cpu size={18} /> },
                      { name: 'Layers', icon: <Layers size={18} /> },
                      { name: 'ShieldCheck', icon: <ShieldCheck size={18} /> },
                    ].map(item => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setServiceForm(prev => ({ ...prev, icon: item.name }))}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition ${
                          serviceForm.icon === item.name
                            ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/30'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
                        }`}
                        title={item.name}
                      >
                        {item.icon}
                        <span className="text-[10px] mt-1 font-mono">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsServiceModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-blue-600/30"
                  >
                    {editingService ? 'Update Service' : 'Save Service'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── CERTIFICATION MODAL ─── */}
      <AnimatePresence>
        {isCertModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-800 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {editingCert ? 'Edit Certification' : 'Add Certification'}
                    </h3>
                    <p className="text-xs text-slate-400">Save your verified credentials and certificates</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCertModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveCert} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Certification Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={certForm.title}
                    onChange={e => setCertForm({ ...certForm, title: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. AWS Certified Cloud Practitioner"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Issuer / Grade / Level <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={certForm.level}
                    onChange={e => setCertForm({ ...certForm, level: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Amazon Web Services, DeepLearning.AI, Grade: Distinction"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Badge Icon
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { name: 'Award', icon: <Award size={18} /> },
                      { name: 'ShieldCheck', icon: <ShieldCheck size={18} /> },
                      { name: 'CheckCircle2', icon: <CheckCircle2 size={18} /> },
                      { name: 'GraduationCap', icon: <GraduationCap size={18} /> },
                    ].map(item => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setCertForm(prev => ({ ...prev, icon: item.name }))}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition ${
                          certForm.icon === item.name
                            ? 'bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-500/30'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'
                        }`}
                        title={item.name}
                      >
                        {item.icon}
                        <span className="text-[10px] mt-1 font-mono">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-700 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsCertModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-blue-600/30"
                  >
                    {editingCert ? 'Update Certification' : 'Save Certification'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
