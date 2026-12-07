import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoClient, Collection } from 'mongodb';
import { PortfolioData } from '../../src/types/portfolio';
import { initialPortfolioData } from './initialData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Fallback store file at data/portfolio.json in project root
const DATA_DIR = path.resolve(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'portfolio.json');
const PUBLIC_DIR = path.resolve(__dirname, '../../public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

type PortfolioDoc = PortfolioData & { _id: string };

export interface ResumePageAsset {
  page: number;
  mimeType: string;
  dataBase64: string;
}

export interface ResumeDoc {
  _id: string;
  filename: string;
  mimeType: string;
  pdfBase64: string;
  pages: ResumePageAsset[];
  updatedAt: string;
}

export interface UploadDoc {
  _id: string;
  filename: string;
  mimeType: string;
  dataBase64: string;
  size: number;
  createdAt: string;
}

export interface StorageStatus {
  connected: boolean;
  storage: 'mongodb' | 'json';
  dbName: string | null;
  uriConfigured: boolean;
  lastError: string | null;
}

// Memory cache for fast synchronous reads
let inMemoryData: PortfolioData | null = null;
let inMemoryResume: ResumeDoc | null = null;
let mongoClient: MongoClient | null = null;
let portfolioCollection: Collection<PortfolioDoc> | null = null;
let resumeCollection: Collection<ResumeDoc> | null = null;
let uploadsCollection: Collection<UploadDoc> | null = null;
let activeDbName: string | null = null;
let lastMongoError: string | null = null;

function readLocalJsonOrSeed(): PortfolioData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (!fs.existsSync(DATA_FILE)) {
      const seed = JSON.parse(JSON.stringify(initialPortfolioData)) as PortfolioData;
      fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }

    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as PortfolioData;
  } catch (err) {
    console.error('Error reading local data file, falling back to initial data:', err);
    return JSON.parse(JSON.stringify(initialPortfolioData)) as PortfolioData;
  }
}

function writeLocalJson(data: PortfolioData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function readLocalResumeOrNull(): ResumeDoc | null {
  try {
    const pdfPath = path.join(PUBLIC_DIR, 'Resume.pdf');
    if (!fs.existsSync(pdfPath)) return null;

    const pdfBase64 = fs.readFileSync(pdfPath).toString('base64');
    const pages: ResumePageAsset[] = [];

    for (const pageNum of [1, 2]) {
      const pagePath = path.join(PUBLIC_DIR, `resume-page-${pageNum}.png`);
      if (fs.existsSync(pagePath)) {
        pages.push({
          page: pageNum,
          mimeType: 'image/png',
          dataBase64: fs.readFileSync(pagePath).toString('base64'),
        });
      }
    }

    return {
      _id: 'main',
      filename: 'Tony_Joy_Resume.pdf',
      mimeType: 'application/pdf',
      pdfBase64,
      pages,
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Error reading local resume files:', err);
    return null;
  }
}

function getMimeTypeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/png';
}

async function seedImageDirectoryToMongo(dirPath: string, excludePrefix?: string): Promise<number> {
  if (!uploadsCollection || !fs.existsSync(dirPath)) return 0;

  const files = fs
    .readdirSync(dirPath)
    .filter((f) => /\.(png|jpe?g|webp|gif|svg)$/i.test(f) && (!excludePrefix || !f.startsWith(excludePrefix)));
  let syncedCount = 0;

  for (const filename of files) {
    const filePath = path.join(dirPath, filename);
    const stats = fs.statSync(filePath);
    if (!stats.isFile()) continue;

    const dataBase64 = fs.readFileSync(filePath).toString('base64');
    const doc: UploadDoc = {
      _id: filename,
      filename,
      mimeType: getMimeTypeFromFilename(filename),
      dataBase64,
      size: stats.size,
      createdAt: stats.birthtime.toISOString(),
    };
    await uploadsCollection.replaceOne({ _id: filename }, doc, { upsert: true });
    syncedCount += 1;
  }

  return syncedCount;
}

async function seedUploadsFromDisk(): Promise<number> {
  const publicMediaCount = await seedImageDirectoryToMongo(PUBLIC_DIR, 'resume-page-');
  const uploadsCount = await seedImageDirectoryToMongo(UPLOADS_DIR);
  return publicMediaCount + uploadsCount;
}

export async function initStore(): Promise<void> {
  const localSeed = readLocalJsonOrSeed();
  inMemoryData = localSeed;
  const localResume = readLocalResumeOrNull();
  inMemoryResume = localResume;

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    lastMongoError = null;
    activeDbName = null;
    console.log('ℹ️ MONGODB_URI not set — using local JSON store (data/portfolio.json)');
    return;
  }

  try {
    const dbName = process.env.MONGODB_DB?.trim() || 'portfolio';
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await mongoClient.connect();

    const db = mongoClient.db(dbName);
    portfolioCollection = db.collection<PortfolioDoc>('portfolio');
    resumeCollection = db.collection<ResumeDoc>('resume');
    uploadsCollection = db.collection<UploadDoc>('uploads');
    activeDbName = dbName;
    lastMongoError = null;

    const existing = await portfolioCollection.findOne({ _id: 'main' });
    if (existing) {
      const { _id: _ignored, ...rest } = existing;
      inMemoryData = rest as PortfolioData;
    } else {
      await portfolioCollection.replaceOne(
        { _id: 'main' },
        { ...localSeed },
        { upsert: true }
      );
      inMemoryData = localSeed;
      console.log('🌱 Seeded MongoDB portfolio document from data/portfolio.json');
    }

    const existingResume = await resumeCollection.findOne({ _id: 'main' });
    if (existingResume) {
      inMemoryResume = existingResume;
    } else if (localResume) {
      await resumeCollection.replaceOne(
        { _id: 'main' },
        localResume,
        { upsert: true }
      );
      inMemoryResume = localResume;
      console.log('📄 Seeded MongoDB resume document from public/Resume.pdf');
    }

    const hasSeededMedia = await uploadsCollection.findOne({ _id: 'photo.jpeg' });
    if (!hasSeededMedia) {
      const seededUploads = await seedUploadsFromDisk();
      if (seededUploads > 0) {
        console.log(`🖼️ Seeded ${seededUploads} media image(s) to MongoDB`);
      }
    }

    console.log(`🗄️ Connected to MongoDB (database: ${dbName})`);
  } catch (err: any) {
    lastMongoError = err?.message || 'MongoDB connection failed';
    console.error('⚠️ MongoDB connection failed, falling back to local JSON store:', err);
    if (mongoClient) {
      await mongoClient.close().catch(() => {});
      mongoClient = null;
    }
    portfolioCollection = null;
    resumeCollection = null;
    uploadsCollection = null;
    activeDbName = null;
  }
}

export function isMongoConnected(): boolean {
  return Boolean(portfolioCollection);
}

let initPromise: Promise<void> | null = null;

export async function ensureStoreInitialized(): Promise<void> {
  if (isMongoConnected()) return;
  if (!initPromise) {
    initPromise = initStore().finally(() => {
      if (!isMongoConnected()) {
        initPromise = null;
      }
    });
  }
  await initPromise;
}

export function getStorageStatus(): StorageStatus {
  const uriConfigured = Boolean(process.env.MONGODB_URI?.trim());
  return {
    connected: isMongoConnected(),
    storage: isMongoConnected() ? 'mongodb' : 'json',
    dbName: activeDbName,
    uriConfigured,
    lastError: lastMongoError,
  };
}

export function getPortfolioData(): PortfolioData {
  if (!inMemoryData) {
    inMemoryData = readLocalJsonOrSeed();
  }
  return inMemoryData;
}

export async function getPortfolioDataAsync(): Promise<PortfolioData> {
  if (portfolioCollection) {
    try {
      const existing = await portfolioCollection.findOne({ _id: 'main' });
      if (existing) {
        const { _id: _ignored, ...rest } = existing;
        inMemoryData = rest as PortfolioData;
        return inMemoryData;
      }
    } catch (err) {
      console.error('Error reading portfolio from MongoDB, using cached data:', err);
    }
  }
  return getPortfolioData();
}

export async function savePortfolioData(data: PortfolioData): Promise<void> {
  try {
    inMemoryData = data;
    if (portfolioCollection) {
      await portfolioCollection.replaceOne(
        { _id: 'main' },
        { ...data },
        { upsert: true }
      );
    } else {
      writeLocalJson(data);
    }
  } catch (err) {
    console.error('Error saving portfolio data:', err);
    throw err;
  }
}

export async function resetPortfolioData(): Promise<PortfolioData> {
  const fresh = JSON.parse(JSON.stringify(initialPortfolioData)) as PortfolioData;
  await savePortfolioData(fresh);
  return fresh;
}

export function getResumeData(): ResumeDoc | null {
  if (!inMemoryResume) {
    inMemoryResume = readLocalResumeOrNull();
  }
  return inMemoryResume;
}

export async function getResumeDataAsync(): Promise<ResumeDoc | null> {
  if (resumeCollection) {
    try {
      const existing = await resumeCollection.findOne({ _id: 'main' });
      if (existing) {
        inMemoryResume = existing;
        return existing;
      }
    } catch (err) {
      console.error('Error reading resume from MongoDB, using cached data:', err);
    }
  }
  return getResumeData();
}

export async function saveResumeData(resume: Omit<ResumeDoc, '_id'>): Promise<ResumeDoc> {
  const doc: ResumeDoc = { _id: 'main', ...resume };
  inMemoryResume = doc;

  if (resumeCollection) {
    await resumeCollection.replaceOne({ _id: 'main' }, doc, { upsert: true });
  } else {
    // Also persist PDF locally when running without MongoDB
    if (!fs.existsSync(PUBLIC_DIR)) {
      fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(PUBLIC_DIR, 'Resume.pdf'), Buffer.from(doc.pdfBase64, 'base64'));
    for (const page of doc.pages) {
      fs.writeFileSync(
        path.join(PUBLIC_DIR, `resume-page-${page.page}.png`),
        Buffer.from(page.dataBase64, 'base64')
      );
    }
  }
  return doc;
}

export async function saveUploadAsset(asset: Omit<UploadDoc, '_id'>): Promise<void> {
  if (!uploadsCollection) return;
  const doc: UploadDoc = { _id: asset.filename, ...asset };
  await uploadsCollection.replaceOne({ _id: asset.filename }, doc, { upsert: true });
}

export async function getUploadAsset(filename: string): Promise<UploadDoc | null> {
  if (!uploadsCollection) return null;
  return uploadsCollection.findOne({ _id: filename });
}

export async function listUploadAssets(): Promise<Array<{ filename: string; url: string; size: number; createdAt: string }>> {
  if (!uploadsCollection) return [];
  const docs = await uploadsCollection
    .find({}, { projection: { _id: 0, filename: 1, size: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map((d) => ({
    filename: d.filename,
    url: `/uploads/${d.filename}`,
    size: d.size,
    createdAt: d.createdAt,
  }));
}

export async function syncLocalDataToMongo(): Promise<{
  portfolioSynced: boolean;
  resumeSynced: boolean;
  uploadsSynced: number;
}> {
  if (!portfolioCollection || !resumeCollection || !uploadsCollection) {
    throw new Error('MongoDB is not connected. Set MONGODB_URI in .env first.');
  }

  const localPortfolio = readLocalJsonOrSeed();
  inMemoryData = localPortfolio;
  await portfolioCollection.replaceOne(
    { _id: 'main' },
    { ...localPortfolio },
    { upsert: true }
  );

  let resumeSynced = false;
  const localResume = readLocalResumeOrNull();
  if (localResume) {
    inMemoryResume = localResume;
    await resumeCollection.replaceOne({ _id: 'main' }, localResume, { upsert: true });
    resumeSynced = true;
  }

  const uploadsSynced = await seedUploadsFromDisk();

  return { portfolioSynced: true, resumeSynced, uploadsSynced };
}

export async function closeStore(): Promise<void> {
  if (mongoClient) {
    await mongoClient.close().catch(() => {});
    mongoClient = null;
    portfolioCollection = null;
    resumeCollection = null;
    uploadsCollection = null;
    activeDbName = null;
  }
}
