import 'dotenv/config';
import { initStore, syncLocalDataToMongo, closeStore, isMongoConnected } from '../data/store';

async function main() {
  await initStore();
  if (!isMongoConnected()) {
    console.error('❌ Cannot seed MongoDB: MONGODB_URI is not configured or connection failed.');
    process.exit(1);
  }
  const result = await syncLocalDataToMongo();
  console.log('✅ Synced local project data & resume to MongoDB:', result);
  await closeStore();
}

main().catch(async (err) => {
  console.error('❌ Seed failed:', err);
  await closeStore();
  process.exit(1);
});
