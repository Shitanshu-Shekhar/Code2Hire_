import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { ApiError } from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_AUDIO_DIR = process.env.AUDIO_STORAGE_DIR
  ? path.resolve(process.env.AUDIO_STORAGE_DIR)
  : path.resolve(__dirname, '../../uploads/interviews');

const MIME_TO_EXT = {
  'audio/webm': 'webm',
  'video/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/wave': 'wav',
  'audio/x-wav': 'wav',
};

export function normalizeAudioMimeType(mimeType = '') {
  const clean = mimeType.split(';')[0].trim().toLowerCase();
  if (clean === 'video/webm') return 'audio/webm';
  return clean || 'audio/webm';
}

export async function saveInterviewAudio({ userId, sessionId, questionNumber, buffer, mimeType }) {
  const cleanMime = normalizeAudioMimeType(mimeType);
  const ext = MIME_TO_EXT[cleanMime] || 'webm';
  const safeUserDir = path.join(BASE_AUDIO_DIR, String(userId));
  await fs.mkdir(safeUserDir, { recursive: true });

  const randomSuffix = crypto.randomBytes(6).toString('hex');
  const fileName = `${sessionId}-q${questionNumber}-${randomSuffix}.${ext}`;
  const fullPath = path.join(safeUserDir, fileName);

  await fs.writeFile(fullPath, buffer);

  return {
    fileKey: `${userId}/${fileName}`,
    mimeType: cleanMime,
    sizeBytes: buffer.length,
  };
}

export async function readInterviewAudio(fileKey, expectedUserId) {
  if (!fileKey || !fileKey.startsWith(`${expectedUserId}/`)) {
    throw new ApiError(403, 'Unauthorized audio access.');
  }

  const resolved = path.resolve(BASE_AUDIO_DIR, fileKey);
  if (!resolved.startsWith(BASE_AUDIO_DIR)) {
    throw new ApiError(400, 'Invalid audio file reference.');
  }

  try {
    return await fs.readFile(resolved);
  } catch {
    throw new ApiError(404, 'Audio recording is no longer available on disk.');
  }
}

export async function deleteInterviewAudio(fileKey) {
  if (!fileKey) return;
  const resolved = path.resolve(BASE_AUDIO_DIR, fileKey);
  if (!resolved.startsWith(BASE_AUDIO_DIR)) return;
  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore missing files on cleanup
  }
}
