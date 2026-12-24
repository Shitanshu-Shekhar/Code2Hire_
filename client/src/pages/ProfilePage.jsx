import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ExternalLink,
  Github,
  Linkedin,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { Card, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  dedupeSkills,
  isValidGithubUrl,
  isValidLinkedinUrl,
  resizeAvatarFileToDataUrl,
  validateProfileForm,
} from '../utils/profileValidation';

function userToFormState(profile) {
  return {
    name: profile?.name || '',
    college: profile?.college || '',
    degree: profile?.degree || '',
    graduationYear:
      profile?.graduationYear !== null && profile?.graduationYear !== undefined
        ? String(profile.graduationYear)
        : '',
    targetRole: profile?.targetRole ?? 'Software Engineer',
    technicalSkills: dedupeSkills(profile?.technicalSkills || []),
    githubUrl: profile?.githubUrl || '',
    linkedinUrl: profile?.linkedinUrl || '',
    avatarUrl: profile?.avatarUrl || '',
  };
}

function serializeComparable(form) {
  return JSON.stringify({
    name: String(form.name || '').trim(),
    college: String(form.college || '').trim(),
    degree: String(form.degree || '').trim(),
    graduationYear: String(form.graduationYear ?? '').trim(),
    targetRole: String(form.targetRole || '').trim(),
    technicalSkills: dedupeSkills(form.technicalSkills || []),
    githubUrl: String(form.githubUrl || '').trim(),
    linkedinUrl: String(form.linkedinUrl || '').trim(),
    avatarUrl: String(form.avatarUrl || '').trim(),
  });
}

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { notify } = useToast();

  const [savedProfile, setSavedProfile] = useState(() => user || null);
  const [form, setForm] = useState(() => userToFormState(user));
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [skillInput, setSkillInput] = useState('');
  const [skillFeedback, setSkillFeedback] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);

  const submitLockRef = useRef(false);
  const fileInputRef = useRef(null);

  const fetchLatestProfile = useCallback(async () => {
    setLoadingProfile(true);
    setLoadError('');
    try {
      const res = await userService.getProfile();
      const latest = res?.data?.user;
      if (!latest) {
        throw new Error('Unable to load profile information.');
      }
      setSavedProfile(latest);
      setForm(userToFormState(latest));
      updateUser(latest);
    } catch (err) {
      setLoadError(err.message || 'Failed to load profile from the server.');
    } finally {
      setLoadingProfile(false);
    }
  }, [updateUser]);

  useEffect(() => {
    fetchLatestProfile();
  }, [fetchLatestProfile]);

  const savedSnapshot = useMemo(
    () => serializeComparable(userToFormState(savedProfile)),
    [savedProfile]
  );
  const currentSnapshot = useMemo(() => serializeComparable(form), [form]);
  const hasChanges = Boolean(savedProfile) && savedSnapshot !== currentSnapshot;

  const initials = useMemo(() => {
    const parts = (form.name || user?.name || 'S').trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }, [form.name, user?.name]);

  const githubCheck = useMemo(() => isValidGithubUrl(form.githubUrl), [form.githubUrl]);
  const linkedinCheck = useMemo(() => isValidLinkedinUrl(form.linkedinUrl), [form.linkedinUrl]);

  const completionPercent = useMemo(() => {
    const checks = [
      Boolean(form.name?.trim()),
      Boolean(form.targetRole?.trim()),
      Boolean(form.college?.trim()),
      Boolean(form.degree?.trim()),
      (form.technicalSkills || []).length > 0,
      Boolean(form.githubUrl?.trim() && githubCheck.ok),
      Boolean(form.linkedinUrl?.trim() && linkedinCheck.ok),
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [form, githubCheck.ok, linkedinCheck.ok]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    clearFieldError(field);
    setSuccessMsg('');
    setSubmitError('');
  };

  const addSkill = () => {
    const raw = skillInput.trim();
    if (!raw) return;

    const candidates = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (candidates.length === 0) return;

    const existingLower = new Set(form.technicalSkills.map((s) => s.toLowerCase()));
    const additions = [];
    const duplicates = [];

    for (const candidate of candidates) {
      if (candidate.length > 40) {
        setSkillFeedback(`"${candidate.slice(0, 20)}..." exceeds 40 characters.`);
        return;
      }
      if (existingLower.has(candidate.toLowerCase())) {
        duplicates.push(candidate);
      } else if (form.technicalSkills.length + additions.length < 40) {
        existingLower.add(candidate.toLowerCase());
        additions.push(candidate);
      }
    }

    if (additions.length > 0) {
      setForm((prev) => ({
        ...prev,
        technicalSkills: [...prev.technicalSkills, ...additions],
      }));
      setSuccessMsg('');
    }

    if (duplicates.length > 0 && additions.length === 0) {
      setSkillFeedback(`${duplicates.join(', ')} is already in your skills list.`);
    } else if (form.technicalSkills.length + additions.length >= 40 && candidates.length > additions.length) {
      setSkillFeedback('Maximum of 40 skills reached.');
    } else {
      setSkillFeedback('');
    }

    setSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    setForm((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter(
        (s) => s.toLowerCase() !== skillToRemove.toLowerCase()
      ),
    }));
    setSkillFeedback('');
    setSuccessMsg('');
  };

  const handlePhotoSelect = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;

    setPhotoBusy(true);
    setSubmitError('');
    try {
      const dataUrl = await resizeAvatarFileToDataUrl(picked);
      setForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
      setSuccessMsg('');
      notify('Photo ready. Click Save Profile to store it to your account.', 'info');
    } catch (err) {
      notify(err.message || 'Could not process image.', 'error');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = () => {
    setForm((prev) => ({ ...prev, avatarUrl: '' }));
    setSuccessMsg('');
  };

  const handleDiscardChanges = () => {
    if (!savedProfile) return;
    setForm(userToFormState(savedProfile));
    setFieldErrors({});
    setSkillFeedback('');
    setSubmitError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || saving) return;

    setSubmitError('');
    setSuccessMsg('');

    const { valid, errors, payload } = validateProfileForm(form);
    if (!valid) {
      setFieldErrors(errors);
      const firstMsg = Object.values(errors)[0] || 'Please fix the highlighted profile fields.';
      setSubmitError(firstMsg);
      notify(firstMsg, 'error');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    submitLockRef.current = true;

    try {
      const res = await userService.updateProfile(payload);
      const updatedUser = res?.data?.user;
      if (!updatedUser) {
        throw new Error('Unexpected response while saving profile.');
      }
      setSavedProfile(updatedUser);
      setForm(userToFormState(updatedUser));
      updateUser(updatedUser);
      setSuccessMsg('Your profile changes have been saved to MongoDB.');
      notify('Profile updated successfully.');
    } catch (err) {
      const backendDetails = Array.isArray(err.details) ? err.details : [];
      if (backendDetails.length > 0) {
        const mappedErrors = {};
        for (const item of backendDetails) {
          if (item.field && !mappedErrors[item.field]) {
            mappedErrors[item.field] = item.message;
          }
        }
        setFieldErrors(mappedErrors);
      }
      const message = err.message || 'Failed to update profile.';
      setSubmitError(message);
      notify(message, 'error');
    } finally {
      setSaving(false);
      submitLockRef.current = false;
    }
  };

  if (loadingProfile) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="h-8 w-52 rounded bg-surface-tertiary animate-pulse" />
        <div className="h-28 rounded-lg border border-border bg-surface animate-pulse" />
        <div className="h-96 rounded-lg border border-border bg-surface animate-pulse" />
      </div>
    );
  }

  if (loadError && !savedProfile) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Student Profile</h1>
          <p className="text-xs text-ink-secondary mt-1">
            Manage your academic background, target role, technical stack, and developer links.
          </p>
        </div>
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-xs text-error-ink">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Unable to load your profile</p>
                <p className="mt-0.5 opacity-90">{loadError}</p>
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={fetchLatestProfile}>
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Student Profile</h1>
          <p className="text-xs text-ink-secondary mt-1">
            Manage your academic background, target role, technical stack, and developer links.
          </p>
        </div>
        <Badge variant={completionPercent === 100 ? 'green' : 'blue'}>
          Profile {completionPercent}% Complete
        </Badge>
      </div>

      {loadError && (
        <div className="p-3 rounded-lg border border-warning-border bg-warning-subtle text-xs text-warning-ink flex items-center justify-between gap-3">
          <span>Could not refresh latest server copy ({loadError}). Showing cached session details.</span>
          <button
            type="button"
            onClick={fetchLatestProfile}
            className="font-semibold underline shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Profile Header & Avatar Overview Card */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              {form.avatarUrl ? (
                <img
                  src={form.avatarUrl}
                  alt={form.name || 'Student avatar'}
                  className="w-16 h-16 rounded-full object-cover border border-border-strong bg-surface-tertiary"
                />
              ) : (
                <div className="w-16 h-16 rounded-full border border-accent-border bg-accent-subtle text-ink font-semibold text-lg flex items-center justify-center">
                  {initials}
                </div>
              )}
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => fileInputRef.current?.click()}
                title="Upload profile photo"
                aria-label="Upload profile photo"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border border-border-strong bg-surface-elevated text-ink hover:bg-surface-hover flex items-center justify-center shadow-sm transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-ink truncate">
                  {form.name || 'Complete your profile'}
                </h2>
                {form.targetRole && <Badge variant="neutral">{form.targetRole}</Badge>}
              </div>
              <p className="text-xs text-ink-muted truncate mt-0.5">
                {user?.email}
                {form.college ? ` · ${form.college}` : ''}
                {form.graduationYear ? ` · Class of ${form.graduationYear}` : ''}
              </p>

              {/* Safe External Profile Links Preview */}
              {(form.githubUrl?.trim() && githubCheck.ok) ||
              (form.linkedinUrl?.trim() && linkedinCheck.ok) ||
              form.avatarUrl ? (
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {form.githubUrl?.trim() && githubCheck.ok && (
                    <a
                      href={githubCheck.normalized}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-surface-secondary hover:bg-surface-hover hover:border-border-strong text-[11px] font-medium text-ink transition-colors"
                    >
                      <Github className="w-3 h-3 text-ink-secondary" />
                      GitHub
                      <ExternalLink className="w-2.5 h-2.5 text-ink-muted" />
                    </a>
                  )}
                  {form.linkedinUrl?.trim() && linkedinCheck.ok && (
                    <a
                      href={linkedinCheck.normalized}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-surface-secondary hover:bg-surface-hover hover:border-border-strong text-[11px] font-medium text-ink transition-colors"
                    >
                      <Linkedin className="w-3 h-3 text-ink-secondary" />
                      LinkedIn
                      <ExternalLink className="w-2.5 h-2.5 text-ink-muted" />
                    </a>
                  )}
                  {form.avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-error-ink hover:bg-surface-hover transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove photo
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <div className="w-full sm:w-44 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-ink-muted">Profile Strength</span>
              <span className="font-mono font-semibold text-ink">{completionPercent}%</span>
            </div>
            <ProgressBar value={completionPercent} />
          </div>
        </div>
      </Card>

      {/* Main Editable Profile Form */}
      <Card>
        <CardHeader
          title="Account & Placement Details"
          description="Email is tied to your login credentials. Click Save Profile to persist updates to MongoDB."
          action={
            hasChanges ? (
              <Badge variant="amber">Unsaved changes</Badge>
            ) : (
              <span className="text-[11px] font-mono text-ink-muted">All changes saved</span>
            )
          }
        />

        <form onSubmit={handleSubmit} noValidate className="space-y-5 mt-5">
          {submitError && (
            <div
              role="alert"
              className="p-3 rounded-md border border-error-border bg-error-subtle text-xs text-error-ink flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3 rounded-md border border-success-border bg-success-subtle text-xs text-success-ink flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full name"
              name="name"
              required
              placeholder="Enter your full name"
              value={form.name}
              error={fieldErrors.name}
              onChange={handleFieldChange('name')}
            />
            <Input
              label="Email address"
              name="email"
              type="email"
              value={user?.email || ''}
              disabled
              hint="Account email cannot be changed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="College / University"
              name="college"
              value={form.college}
              placeholder="e.g. NIT, IIIT, VIT"
              error={fieldErrors.college}
              onChange={handleFieldChange('college')}
            />
            <Input
              label="Degree"
              name="degree"
              value={form.degree}
              placeholder="e.g. B.Tech CSE"
              error={fieldErrors.degree}
              onChange={handleFieldChange('degree')}
            />
            <Input
              label="Graduation year"
              name="graduationYear"
              type="number"
              min={2000}
              max={2035}
              placeholder="e.g. 2026"
              value={form.graduationYear}
              error={fieldErrors.graduationYear}
              onChange={handleFieldChange('graduationYear')}
            />
          </div>

          <Input
            label="Target job role"
            name="targetRole"
            value={form.targetRole}
            placeholder="e.g. Software Engineer, Backend Developer"
            error={fieldErrors.targetRole}
            onChange={handleFieldChange('targetRole')}
          />

          {/* Technical Skills Management */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="profile-skill-input" className="block text-xs font-medium text-ink">
                Technical skills
              </label>
              <span className="text-[11px] font-mono text-ink-muted">
                {form.technicalSkills.length} / 40
              </span>
            </div>

            <div className="flex gap-2">
              <input
                id="profile-skill-input"
                type="text"
                value={skillInput}
                onChange={(e) => {
                  setSkillInput(e.target.value);
                  if (skillFeedback) setSkillFeedback('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add skills (e.g. Java, React, SQL) and press Enter"
                className="flex-1 h-9 px-3 text-sm bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted hover:border-border-strong focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/25 transition-colors"
              />
              <Button
                type="button"
                variant="secondary"
                disabled={!skillInput.trim() || form.technicalSkills.length >= 40}
                onClick={addSkill}
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>

            {skillFeedback && <p className="text-xs text-warning-ink">{skillFeedback}</p>}

            <div className="flex flex-wrap gap-1.5 pt-1 min-h-[28px] items-center">
              {form.technicalSkills.length === 0 ? (
                <span className="text-xs text-ink-muted">
                  No skills added yet. Add your core languages, frameworks, and tools above.
                </span>
              ) : (
                form.technicalSkills.map((skill) => (
                  <Badge key={skill} variant="neutral" className="gap-1.5 pr-1 py-1">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="text-ink-muted hover:text-error-ink rounded transition-colors p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
          </div>

          {/* GitHub and LinkedIn URLs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="profile-github-url" className="block text-xs font-medium text-ink">
                  GitHub URL
                </label>
                {form.githubUrl?.trim() && githubCheck.ok && (
                  <a
                    href={githubCheck.normalized}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                  >
                    Open
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <Input
                id="profile-github-url"
                name="githubUrl"
                type="text"
                inputMode="url"
                placeholder="https://github.com/username"
                value={form.githubUrl}
                error={fieldErrors.githubUrl}
                onChange={handleFieldChange('githubUrl')}
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="profile-linkedin-url" className="block text-xs font-medium text-ink">
                  LinkedIn URL
                </label>
                {form.linkedinUrl?.trim() && linkedinCheck.ok && (
                  <a
                    href={linkedinCheck.normalized}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                  >
                    Open
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <Input
                id="profile-linkedin-url"
                name="linkedinUrl"
                type="text"
                inputMode="url"
                placeholder="https://linkedin.com/in/username"
                value={form.linkedinUrl}
                error={fieldErrors.linkedinUrl}
                onChange={handleFieldChange('linkedinUrl')}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-border">
            {hasChanges && (
              <Button
                type="button"
                variant="secondary"
                disabled={saving}
                onClick={handleDiscardChanges}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </Button>
            )}
            <Button
              type="submit"
              variant="brand"
              loading={saving}
              disabled={!hasChanges || saving}
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save profile'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
