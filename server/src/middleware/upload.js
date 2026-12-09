import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const storage = multer.memoryStorage();

function pdfFileFilter(_req, file, cb) {
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfExt = file.originalname?.toLowerCase().endsWith('.pdf');
  if (!isPdfMime && !isPdfExt) {
    return cb(new ApiError(400, 'Only PDF files (.pdf) are allowed for resume analysis.'));
  }
  return cb(null, true);
}

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'video/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/mpeg',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
]);

function audioFileFilter(_req, file, cb) {
  const baseMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
  const ext = (file.originalname || '').toLowerCase();
  const hasAudioExt = /\.(webm|ogg|m4a|mp4|mp3|wav)$/.test(ext);
  if (!ALLOWED_AUDIO_MIMES.has(baseMime) && !hasAudioExt) {
    return cb(new ApiError(400, 'Unsupported audio format. Please record using your microphone (webm, wav, ogg, mp4, or mp3).'));
  }
  return cb(null, true);
}

export const resumeUpload = multer({
  storage,
  limits: {
    fileSize: MAX_PDF_SIZE_BYTES,
    files: 1,
  },
  fileFilter: pdfFileFilter,
});

export const audioUpload = multer({
  storage,
  limits: {
    fileSize: MAX_AUDIO_SIZE_BYTES,
    files: 1,
  },
  fileFilter: audioFileFilter,
});
