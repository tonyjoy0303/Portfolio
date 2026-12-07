import 'dotenv/config';
import express from 'express';
import path from 'path';
import apiRouter from '../server/routes/api';
import { ensureStoreInitialized, getUploadAsset } from '../server/data/store';

const app = express();

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Ensure MongoDB connection and initial seed are ready on serverless cold starts
app.use(async (_req, _res, next) => {
  try {
    await ensureStoreInitialized();
  } catch (err) {
    console.error('Store initialization error:', err);
  }
  next();
});

// Serve uploaded images from MongoDB on Vercel
app.get('/uploads/:filename', async (req, res) => {
  try {
    const filename = path.basename(req.params.filename);
    const asset = await getUploadAsset(filename);
    if (!asset) {
      return res.status(404).json({ error: 'Uploaded image not found' });
    }
    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType || 'image/png');
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(buffer);
  } catch (err) {
    console.error('Upload serve error:', err);
    return res.status(500).json({ error: 'Failed to load uploaded image' });
  }
});

// Mount REST API routes
app.use('/api', apiRouter);

export default app;
