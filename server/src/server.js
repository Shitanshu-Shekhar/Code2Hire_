import app from './app.js';
import env, { validateEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedReferenceData } from './seed/seedDatabase.js';

async function startServer() {
  try {
    validateEnv();
    await connectDB();
    console.log('[Code2Hire] Connected to MongoDB');

    const seedStats = await seedReferenceData();
    console.log(
      `[Code2Hire] Reference data ready (${seedStats.questionsSeeded} DSA questions, ${seedStats.companiesSeeded} companies)`
    );

    const server = app.listen(env.port, () => {
      console.log(`[Code2Hire] API server listening on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`[Code2Hire] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Code2Hire] Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
