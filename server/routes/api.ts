import { Router, Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import {
  getPortfolioDataAsync,
  savePortfolioData,
  resetPortfolioData,
  isMongoConnected,
  getStorageStatus,
  getResumeDataAsync,
  saveResumeData,
  saveUploadAsset,
  getUploadAsset,
  listUploadAssets,
  syncLocalDataToMongo,
} from '../data/store';
import {
  PublicAdmin,
  readAdmins,
  sanitizeAdmin,
  verifyPassword,
  verifyEnvAdminCredentials,
  issueSessionToken,
  verifySessionToken,
  revokeSessionToken,
} from '../data/auth';
import {
  ProjectItem,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  SkillCategory,
  SpecializedService,
  ContactMessage,
  ProfileData
} from '../../src/types/portfolio';

const router = Router();

interface AuthenticatedRequest extends Request {
  admin?: PublicAdmin;
  authToken?: string;
}

function getBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

function extractAuthenticatedAdmin(req: Request): PublicAdmin | null {
  const token = getBearerToken(req);
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  if (payload.sub === 'admin-env' && process.env.ADMIN_PASSWORD?.trim()) {
    return {
      id: 'admin-env',
      name: payload.name,
      email: payload.email,
      role: 'admin',
      createdAt: new Date(0).toISOString(),
    };
  }

  const admins = readAdmins();
  const found = admins.find(a => a.id === payload.sub);
  if (!found) return null;
  return sanitizeAdmin(found);
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in as admin.' });
  }

  const admin = extractAuthenticatedAdmin(req);
  if (!admin) {
    return res.status(401).json({ error: 'Invalid or expired admin session. Please sign in again.' });
  }

  req.admin = admin;
  req.authToken = token;
  next();
}

// ─── Health check ───
router.get('/health', (_req: Request, res: Response) => {
  const storageStatus = getStorageStatus();
  res.json({
    status: 'ok',
    ...storageStatus,
    timestamp: new Date().toISOString(),
  });
});

// ─── Admin Authentication Routes (Single Admin Sign-In Only) ───
router.get('/auth/status', (req: Request, res: Response) => {
  const admins = readAdmins();
  const admin = extractAuthenticatedAdmin(req);
  const configured = Boolean(process.env.ADMIN_PASSWORD?.trim()) || admins.length > 0;

  res.json({
    configured,
    authenticated: Boolean(admin),
    admin,
  });
});

router.post('/auth/signin', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!normalizedEmail || !rawPassword) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Check configured environment admin credentials first (overrides stored hash if set)
    if (process.env.ADMIN_PASSWORD?.trim()) {
      const envAdmin = verifyEnvAdminCredentials(normalizedEmail, rawPassword);
      if (!envAdmin) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      const token = issueSessionToken(envAdmin);
      return res.json({
        message: 'Signed in successfully.',
        token,
        admin: envAdmin,
      });
    }

    // Otherwise authenticate against the single stored admin account
    const admins = readAdmins();
    const singleAdmin = admins[0];
    if (!singleAdmin) {
      return res.status(403).json({
        error: 'Admin credentials are not configured. Please set ADMIN_PASSWORD in environment secrets.',
      });
    }

    if (
      singleAdmin.email.toLowerCase() !== normalizedEmail ||
      !verifyPassword(rawPassword, singleAdmin.passwordHash)
    ) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const publicAdmin = sanitizeAdmin(singleAdmin);
    const token = issueSessionToken(publicAdmin);
    res.json({
      message: 'Signed in successfully.',
      token,
      admin: publicAdmin,
    });
  } catch (err) {
    console.error('Signin error:', err);
    res.status(500).json({ error: 'Failed to sign in.' });
  }
});

router.post('/auth/signout', (req: Request, res: Response) => {
  const token = getBearerToken(req);
  if (token) {
    revokeSessionToken(token);
  }
  res.json({ success: true, message: 'Signed out successfully.' });
});

router.get('/auth/me', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  res.json({ admin: req.admin });
});

// ─── Get all portfolio data in one call ───
router.get('/portfolio', async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const isAdmin = Boolean(extractAuthenticatedAdmin(req));
    res.json({
      ...data,
      // Only expose visitor messages (PII) to authenticated admins
      messages: isAdmin ? (data.messages || []) : [],
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve portfolio data' });
  }
});

// ─── Profile CRUD ───
router.get('/profile', async (_req: Request, res: Response) => {
  const data = await getPortfolioDataAsync();
  res.json(data.profile);
});

router.put('/profile', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const updatedProfile: ProfileData = {
      ...data.profile,
      ...req.body
    };
    data.profile = updatedProfile;
    await savePortfolioData(data);
    res.json({ message: 'Profile updated successfully', profile: data.profile });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ─── Projects CRUD ───
router.get('/projects', async (_req: Request, res: Response) => {
  const data = await getPortfolioDataAsync();
  res.json(data.projects);
});

router.post('/projects', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const newProject: ProjectItem = {
      id: req.body.id || `proj-${Date.now()}`,
      title: req.body.title || 'Untitled Project',
      desc: req.body.desc || '',
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      image: req.body.image || '/actory.webp',
      github: req.body.github || '',
      live: req.body.live || '',
      featured: Boolean(req.body.featured)
    };

    data.projects.unshift(newProject);
    data.profile.stats.projectsCount = data.projects.length;
    await savePortfolioData(data);
    res.status(201).json({ message: 'Project created successfully', project: newProject });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

router.put('/projects/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const index = data.projects.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Project not found' });
    }

    data.projects[index] = {
      ...data.projects[index],
      ...req.body,
      id // preserve ID
    };

    await savePortfolioData(data);
    res.json({ message: 'Project updated successfully', project: data.projects[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project' });
  }
});

router.delete('/projects/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const initialLen = data.projects.length;
    data.projects = data.projects.filter(p => p.id !== id);

    if (data.projects.length === initialLen) {
      return res.status(404).json({ error: 'Project not found' });
    }

    data.profile.stats.projectsCount = data.projects.length;
    await savePortfolioData(data);
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// ─── Skills CRUD ───
router.get('/skills', async (_req: Request, res: Response) => {
  const data = await getPortfolioDataAsync();
  res.json({
    categories: data.skillCategories,
    services: data.services
  });
});

router.post('/skills/category', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const newCategory: SkillCategory = {
      id: req.body.id || `cat-${Date.now()}`,
      category: req.body.category || 'New Category',
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
      icon: req.body.icon || 'Layout'
    };

    data.skillCategories.push(newCategory);
    await savePortfolioData(data);
    res.status(201).json({ message: 'Skill category added', category: newCategory });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add skill category' });
  }
});

router.put('/skills/category/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const index = data.skillCategories.findIndex(c => c.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Category not found' });
    }

    data.skillCategories[index] = {
      ...data.skillCategories[index],
      ...req.body,
      id
    };

    await savePortfolioData(data);
    res.json({ message: 'Skill category updated', category: data.skillCategories[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update skill category' });
  }
});

router.delete('/skills/category/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    data.skillCategories = data.skillCategories.filter(c => c.id !== id);
    await savePortfolioData(data);
    res.json({ message: 'Skill category deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// ─── Specialized Services CRUD ───
router.post('/skills/service', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const newService: SpecializedService = {
      id: req.body.id || `srv-${Date.now()}`,
      title: req.body.title || 'New Service',
      desc: req.body.desc || '',
      icon: req.body.icon || 'Rocket'
    };
    data.services.push(newService);
    await savePortfolioData(data);
    res.status(201).json({ message: 'Service added', service: newService });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add service' });
  }
});

router.put('/skills/service/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const index = data.services.findIndex(s => s.id === id);
    if (index === -1) return res.status(404).json({ error: 'Service not found' });

    data.services[index] = { ...data.services[index], ...req.body, id };
    await savePortfolioData(data);
    res.json({ message: 'Service updated', service: data.services[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update service' });
  }
});

router.delete('/skills/service/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    data.services = data.services.filter(s => s.id !== id);
    await savePortfolioData(data);
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

// ─── Experience CRUD ───
router.get('/experience', async (_req: Request, res: Response) => {
  const data = await getPortfolioDataAsync();
  res.json(data.experiences);
});

router.post('/experience', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const newExp: ExperienceItem = {
      id: req.body.id || `exp-${Date.now()}`,
      period: req.body.period || 'Recent',
      title: req.body.title || 'Role Title',
      org: req.body.org || 'Organization',
      points: Array.isArray(req.body.points) ? req.body.points : [],
      tags: Array.isArray(req.body.tags) ? req.body.tags : []
    };

    data.experiences.unshift(newExp);
    data.profile.stats.internshipsCount = data.experiences.length;
    await savePortfolioData(data);
    res.status(201).json({ message: 'Experience added', experience: newExp });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add experience' });
  }
});

router.put('/experience/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const index = data.experiences.findIndex(e => e.id === id);

    if (index === -1) return res.status(404).json({ error: 'Experience not found' });

    data.experiences[index] = {
      ...data.experiences[index],
      ...req.body,
      id
    };

    await savePortfolioData(data);
    res.json({ message: 'Experience updated', experience: data.experiences[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update experience' });
  }
});

router.delete('/experience/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    data.experiences = data.experiences.filter(e => e.id !== id);
    data.profile.stats.internshipsCount = data.experiences.length;
    await savePortfolioData(data);
    res.json({ message: 'Experience deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete experience' });
  }
});

// ─── Education & Certifications CRUD ───
router.get('/education', async (_req: Request, res: Response) => {
  const data = await getPortfolioDataAsync();
  res.json({
    education: data.education,
    certifications: data.certifications,
    coursework: data.coursework
  });
});

router.post('/education', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const newEdu: EducationItem = {
      id: req.body.id || `edu-${Date.now()}`,
      degree: req.body.degree || 'Degree Program',
      institution: req.body.institution || 'Institution Name',
      period: req.body.period || 'Year - Year',
      score: req.body.score || '',
      desc: req.body.desc || '',
      highlights: Array.isArray(req.body.highlights) ? req.body.highlights : []
    };

    data.education.push(newEdu);
    await savePortfolioData(data);
    res.status(201).json({ message: 'Education record added', education: newEdu });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add education' });
  }
});

router.put('/education/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const index = data.education.findIndex(e => e.id === id);

    if (index === -1) return res.status(404).json({ error: 'Education record not found' });

    data.education[index] = { ...data.education[index], ...req.body, id };
    await savePortfolioData(data);
    res.json({ message: 'Education updated', education: data.education[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update education' });
  }
});

router.delete('/education/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    data.education = data.education.filter(e => e.id !== id);
    await savePortfolioData(data);
    res.json({ message: 'Education deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete education' });
  }
});

// Certifications CRUD
router.post('/certifications', requireAdmin, async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const newCert: CertificationItem = {
      id: req.body.id || `cert-${Date.now()}`,
      title: req.body.title || 'Certification Title',
      level: req.body.level || 'Issuer / Level',
      icon: req.body.icon || 'Award'
    };

    data.certifications.push(newCert);
    data.profile.stats.certificationsCount = data.certifications.length;
    await savePortfolioData(data);
    res.status(201).json({ message: 'Certification added', certification: newCert });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add certification' });
  }
});

router.put('/certifications/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const index = data.certifications.findIndex(c => c.id === id);

    if (index === -1) return res.status(404).json({ error: 'Certification not found' });

    data.certifications[index] = { ...data.certifications[index], ...req.body, id };
    await savePortfolioData(data);
    res.json({ message: 'Certification updated', certification: data.certifications[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update certification' });
  }
});

router.delete('/certifications/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    data.certifications = data.certifications.filter(c => c.id !== id);
    data.profile.stats.certificationsCount = data.certifications.length;
    await savePortfolioData(data);
    res.json({ message: 'Certification deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete certification' });
  }
});

// ─── Contact Messages CRUD ───
router.get('/messages', requireAdmin, async (_req: Request, res: Response) => {
  const data = await getPortfolioDataAsync();
  res.json(data.messages || []);
});

router.post('/messages', async (req: Request, res: Response) => {
  try {
    const data = await getPortfolioDataAsync();
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    const newMessage: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim(),
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
      read: false
    };

    if (!data.messages) {
      data.messages = [];
    }
    data.messages.unshift(newMessage);
    await savePortfolioData(data);

    res.status(201).json({
      success: true,
      message: 'Message delivered to backend successfully!',
      inquiry: newMessage
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' });
  }
});

router.patch('/messages/:id/read', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    const msg = data.messages?.find(m => m.id === id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });

    msg.read = req.body.read !== undefined ? Boolean(req.body.read) : !msg.read;
    await savePortfolioData(data);
    res.json({ message: 'Status updated', messageItem: msg });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update message' });
  }
});

router.delete('/messages/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await getPortfolioDataAsync();
    data.messages = data.messages?.filter(m => m.id !== id) || [];
    await savePortfolioData(data);
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// ─── File Upload (Project Cover Photos & Assets) ───
router.post('/upload', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { dataUrl, image, filename } = req.body;
    const base64Content = dataUrl || image;

    if (!base64Content || typeof base64Content !== 'string') {
      return res.status(400).json({ error: 'No image data provided' });
    }

    // Match base64 Data URL format if present
    const matches = base64Content.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let mimeType = 'image/png';
    let rawBase64 = base64Content;

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      rawBase64 = matches[2];
    }

    // Derive extension from mime type or filename
    let extension = 'png';
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) extension = 'jpg';
    else if (mimeType.includes('webp')) extension = 'webp';
    else if (mimeType.includes('gif')) extension = 'gif';
    else if (mimeType.includes('svg')) extension = 'svg';

    // Sanitize base name
    const rawName = typeof filename === 'string' && filename ? filename : 'cover';
    const cleanName = rawName
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/\.[^/.]+$/, '')
      .slice(0, 30);

    const uniqueFilename = `cover-${Date.now()}-${cleanName}.${extension}`;
    const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');

    const filePath = path.resolve(uploadsDir, uniqueFilename);
    if (!filePath.startsWith(uploadsDir + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload file path' });
    }
    const buffer = Buffer.from(rawBase64, 'base64');

    // Limit check: 10MB
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image exceeds maximum allowable size (10MB)' });
    }

    const mongoConnected = isMongoConnected();
    if (mongoConnected) {
      await saveUploadAsset({
        filename: uniqueFilename,
        mimeType: mimeType || `image/${extension === 'jpg' ? 'jpeg' : extension}`,
        dataBase64: rawBase64,
        size: buffer.length,
        createdAt: new Date().toISOString(),
      });
    }

    // Save local copy when filesystem is writable; ignore EROFS on serverless (e.g. Vercel)
    try {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      fs.writeFileSync(filePath, buffer);
    } catch (fsErr) {
      if (!mongoConnected) {
        throw fsErr;
      }
    }

    const publicUrl = `/api/media/${uniqueFilename}`;
    res.status(201).json({
      success: true,
      message: 'Image uploaded and saved to database successfully',
      url: publicUrl,
      filename: uniqueFilename,
      size: buffer.length
    });
  } catch (err: any) {
    console.error('File upload error:', err);
    res.status(500).json({ error: 'Failed to process and save uploaded cover image' });
  }
});

// ─── Serve Media Images from MongoDB (with local public fallback) ───
router.get('/media/:filename', async (req: Request, res: Response) => {
  try {
    const filename = path.basename(req.params.filename);
    const asset = await getUploadAsset(filename);
    if (asset) {
      const buffer = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType || 'image/png');
      res.setHeader('Content-Length', buffer.length);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(buffer);
    }

    const uploadsCandidate = path.resolve(process.cwd(), 'public', 'uploads', filename);
    if (fs.existsSync(uploadsCandidate) && fs.statSync(uploadsCandidate).isFile()) {
      return res.sendFile(uploadsCandidate);
    }

    const publicCandidate = path.resolve(process.cwd(), 'public', filename);
    if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
      return res.sendFile(publicCandidate);
    }

    return res.status(404).json({ error: 'Media file not found' });
  } catch (err) {
    console.error('Media serve error:', err);
    return res.status(500).json({ error: 'Failed to load media file' });
  }
});

// ─── List Uploaded Images ───
router.get('/uploads', requireAdmin, async (_req: Request, res: Response) => {
  try {
    if (isMongoConnected()) {
      const mongoUploads = await listUploadAssets();
      if (mongoUploads.length > 0) {
        return res.json(mongoUploads);
      }
    }

    const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      return res.json([]);
    }
    const files = fs.readdirSync(uploadsDir)
      .filter(f => /\.(png|jpe?g|webp|gif|svg)$/i.test(f))
      .map(file => {
        const stats = fs.statSync(path.join(uploadsDir, file));
        return {
          filename: file,
          url: `/uploads/${file}`,
          size: stats.size,
          createdAt: stats.birthtime.toISOString()
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(files);
  } catch (err) {
    res.status(500).json({ error: 'Failed to list uploads' });
  }
});

// ─── Resume Storage & Serving ───
router.get('/resume', async (_req: Request, res: Response) => {
  const resume = await getResumeDataAsync();
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }
  res.json({
    filename: resume.filename,
    mimeType: resume.mimeType,
    pageCount: resume.pages.length,
    pages: resume.pages.map(p => `/api/resume/page/${p.page}`),
    pdfUrl: '/api/resume/pdf',
    updatedAt: resume.updatedAt,
    storage: isMongoConnected() ? 'mongodb' : 'local',
  });
});

router.get('/resume/pdf', async (req: Request, res: Response) => {
  const resume = await getResumeDataAsync();
  if (!resume || !resume.pdfBase64) {
    return res.status(404).json({ error: 'Resume PDF not found' });
  }
  const buffer = Buffer.from(resume.pdfBase64, 'base64');
  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  res.setHeader('Content-Type', resume.mimeType || 'application/pdf');
  res.setHeader('Content-Disposition', `${disposition}; filename="${resume.filename || 'Tony_Joy_Resume.pdf'}"`);
  res.setHeader('Content-Length', buffer.length);
  res.send(buffer);
});

router.get('/resume/page/:page', async (req: Request, res: Response) => {
  const resume = await getResumeDataAsync();
  const pageNum = Number(req.params.page);
  const pageAsset = resume?.pages.find(p => p.page === pageNum);
  if (!pageAsset) {
    return res.status(404).json({ error: 'Resume page not found' });
  }
  const buffer = Buffer.from(pageAsset.dataBase64, 'base64');
  res.setHeader('Content-Type', pageAsset.mimeType || 'image/png');
  res.setHeader('Content-Length', buffer.length);
  res.send(buffer);
});

router.put('/resume', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { filename, pdfBase64, pages } = req.body || {};
    if (!pdfBase64 || typeof pdfBase64 !== 'string') {
      return res.status(400).json({ error: 'pdfBase64 is required' });
    }
    const cleanPdfBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
    const existing = await getResumeDataAsync();
    const saved = await saveResumeData({
      filename: typeof filename === 'string' && filename.trim() ? filename.trim() : (existing?.filename || 'Tony_Joy_Resume.pdf'),
      mimeType: 'application/pdf',
      pdfBase64: cleanPdfBase64,
      pages: Array.isArray(pages) ? pages : (existing?.pages || []),
      updatedAt: new Date().toISOString(),
    });
    res.json({
      message: 'Resume updated successfully',
      filename: saved.filename,
      pageCount: saved.pages.length,
      updatedAt: saved.updatedAt,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update resume' });
  }
});

// ─── Sync Local Project Data & Resume to MongoDB ───
router.post('/sync-mongo', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const result = await syncLocalDataToMongo();
    res.json({ message: 'Local portfolio data and resume synced to MongoDB', ...result });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Failed to sync to MongoDB' });
  }
});

// ─── Reset All Data to Default ───
router.post('/reset', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const freshData = await resetPortfolioData();
    res.json({ message: 'Portfolio database successfully reset to factory defaults', data: freshData });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset portfolio data' });
  }
});

export default router;
