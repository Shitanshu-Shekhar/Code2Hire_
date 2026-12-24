export function normalizeProfileUrl(raw, platform) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const lower = trimmed.toLowerCase();
  if (
    platform === 'github' &&
    (lower.startsWith('github.com/') || lower.startsWith('www.github.com/'))
  ) {
    return `https://${trimmed}`;
  }
  if (
    platform === 'linkedin' &&
    (lower.startsWith('linkedin.com/') ||
      lower.startsWith('www.linkedin.com/') ||
      /^[a-z]{2}\.linkedin\.com\//i.test(lower))
  ) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function isValidGithubUrl(raw) {
  const value = normalizeProfileUrl(raw, 'github');
  if (!value) return { ok: true, normalized: '' };
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return {
      ok: false,
      normalized: value,
      message: 'Enter a valid GitHub profile URL (e.g. https://github.com/username).',
    };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      ok: false,
      normalized: value,
      message: 'GitHub URL must start with http:// or https://.',
    };
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    return {
      ok: false,
      normalized: value,
      message: 'GitHub URL must use the github.com domain (e.g. https://github.com/username).',
    };
  }
  const path = parsed.pathname.replace(/^\/+|\/+$/g, '');
  if (!path || /\s/.test(path)) {
    return {
      ok: false,
      normalized: value,
      message: 'Include your GitHub username (e.g. https://github.com/username).',
    };
  }
  return { ok: true, normalized: value };
}

export function isValidLinkedinUrl(raw) {
  const value = normalizeProfileUrl(raw, 'linkedin');
  if (!value) return { ok: true, normalized: '' };
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return {
      ok: false,
      normalized: value,
      message: 'Enter a valid LinkedIn profile URL (e.g. https://linkedin.com/in/username).',
    };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      ok: false,
      normalized: value,
      message: 'LinkedIn URL must start with http:// or https://.',
    };
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) {
    return {
      ok: false,
      normalized: value,
      message: 'LinkedIn URL must use the linkedin.com domain (e.g. https://linkedin.com/in/username).',
    };
  }
  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  if (!/^\/(in|pub|company)\/[^/\s]+/i.test(cleanPath)) {
    return {
      ok: false,
      normalized: value,
      message: 'LinkedIn profile URL should look like https://linkedin.com/in/username.',
    };
  }
  return { ok: true, normalized: value };
}

export function dedupeSkills(skills = []) {
  const seen = new Map();
  for (const item of skills) {
    const clean = String(item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, clean.slice(0, 40));
    }
    if (seen.size >= 40) break;
  }
  return Array.from(seen.values());
}

export function validateProfileForm(form) {
  const errors = {};
  const name = String(form.name || '').trim();
  const college = String(form.college || '').trim();
  const degree = String(form.degree || '').trim();
  const targetRole = String(form.targetRole || '').trim();
  const rawYear = String(form.graduationYear ?? '').trim();

  if (name.length < 2 || name.length > 80) {
    errors.name = 'Full name must be between 2 and 80 characters.';
  }
  if (college.length > 120) {
    errors.college = 'College name cannot exceed 120 characters.';
  }
  if (degree.length > 80) {
    errors.degree = 'Degree cannot exceed 80 characters.';
  }
  if (targetRole.length > 80) {
    errors.targetRole = 'Target role cannot exceed 80 characters.';
  }

  let graduationYear = null;
  if (rawYear !== '') {
    const parsedYear = Number(rawYear);
    if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2035) {
      errors.graduationYear = 'Graduation year must be between 2000 and 2035.';
    } else {
      graduationYear = parsedYear;
    }
  }

  const ghCheck = isValidGithubUrl(form.githubUrl);
  if (!ghCheck.ok) {
    errors.githubUrl = ghCheck.message;
  }

  const liCheck = isValidLinkedinUrl(form.linkedinUrl);
  if (!liCheck.ok) {
    errors.linkedinUrl = liCheck.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    payload: {
      name,
      college,
      degree,
      graduationYear,
      targetRole,
      technicalSkills: dedupeSkills(form.technicalSkills),
      githubUrl: ghCheck.normalized,
      linkedinUrl: liCheck.normalized,
      avatarUrl: String(form.avatarUrl || '').trim(),
    },
  };
}

export function resizeAvatarFileToDataUrl(file, maxSize = 160) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Please select a valid PNG, JPG, or WebP image file.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Profile photo file must be smaller than 5 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        const scale = Math.max(maxSize / img.width, maxSize / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = (maxSize - drawW) / 2;
        const offsetY = (maxSize - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
