import DSAQuestion from '../models/DSAQuestion.js';
import Company from '../models/Company.js';
import { DSA_QUESTIONS_SEED } from './dsaQuestions.js';
import { COMPANIES_SEED } from './companies.js';
import { connectDB, disconnectDB } from '../config/db.js';
import env from '../config/env.js';
import { fileURLToPath } from 'url';

export async function seedReferenceData() {
  const questionOps = DSA_QUESTIONS_SEED.map((q) => ({
    updateOne: {
      filter: { slug: q.slug },
      update: { $set: q },
      upsert: true,
    },
  }));

  const companyOps = COMPANIES_SEED.map((c) => ({
    updateOne: {
      filter: { slug: c.slug },
      update: { $set: c },
      upsert: true,
    },
  }));

  await DSAQuestion.bulkWrite(questionOps);
  await Company.bulkWrite(companyOps);

  return {
    questionsSeeded: DSA_QUESTIONS_SEED.length,
    companiesSeeded: COMPANIES_SEED.length,
  };
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  (async () => {
    try {
      await connectDB(env.mongodbUri);
      const result = await seedReferenceData();
      console.log('[Code2Hire Seed] Complete:', result);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('[Code2Hire Seed] Failed:', err);
      process.exit(1);
    }
  })();
}
