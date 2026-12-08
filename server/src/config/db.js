import mongoose from 'mongoose';
import env from './env.js';

export async function connectDB(uri = env.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Set it in server/.env before starting the server.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });

  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
