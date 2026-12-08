import { createRequire } from 'module';
import { ApiError } from '../utils/ApiError.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

export async function extractTextFromPdfBuffer(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 5) {
    throw new ApiError(400, 'Uploaded resume file is empty or invalid.');
  }

  // Verify PDF magic header (%PDF-)
  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new ApiError(400, 'Invalid PDF file signature. Please upload a valid PDF document.');
  }

  let parsed;
  try {
    // Copy into an unpooled Uint8Array (byteOffset 0) because pdf-parse's pdf.js reads .buffer directly
    parsed = await pdfParse(new Uint8Array(buffer));
  } catch {
    throw new ApiError(400, 'Could not read PDF contents. Ensure the file is not corrupted or password-protected.');
  }

  const cleanedText = (parsed?.text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (cleanedText.length < 40) {
    throw new ApiError(
      400,
      'Could not extract sufficient readable text from this PDF. If this is a scanned image PDF, export a text-selectable PDF instead.'
    );
  }

  return cleanedText;
}
