import { useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { Card, CardHeader } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { notify } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    degree: user?.degree || '',
    graduationYear: user?.graduationYear ? String(user.graduationYear) : '',
    targetRole: user?.targetRole || 'Software Engineer',
    technicalSkills: user?.technicalSkills || [],
    githubUrl: user?.githubUrl || '',
    linkedinUrl: user?.linkedinUrl || '',
  });

  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!form.technicalSkills.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        technicalSkills: [...prev.technicalSkills, trimmed],
      }));
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSaving(true);
    try {
      const res = await userService.updateProfile({
        ...form,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
      });
      updateUser(res.data.user);
      setSuccessMsg('Profile updated successfully.');
      notify('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      notify(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Student Profile</h1>
        <p className="text-xs text-ink-secondary mt-1">
          Manage your academic background, target role, technical stack, and developer links.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Account & Placement Details"
          description="Email is tied to your login credentials"
        />

        <form onSubmit={handleSubmit} className="space-y-5 mt-5">
          {error && (
            <div className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded border border-emerald-200 bg-emerald-50 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              label="Email address"
              type="email"
              value={user?.email || ''}
              disabled
              hint="Account email cannot be changed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="College / University"
              value={form.college}
              placeholder="e.g. NIT, IIIT, VIT"
              onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
            />
            <Input
              label="Degree"
              value={form.degree}
              placeholder="e.g. B.Tech CSE"
              onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
            />
            <Input
              label="Graduation year"
              type="number"
              min={2000}
              max={2035}
              value={form.graduationYear}
              onChange={(e) => setForm((p) => ({ ...p, graduationYear: e.target.value }))}
            />
          </div>

          <Input
            label="Target job role"
            value={form.targetRole}
            placeholder="Software Engineer / Backend Engineer"
            onChange={(e) => setForm((p) => ({ ...p, targetRole: e.target.value }))}
          />

          {/* Technical Skills */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-ink">Technical skills</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add a skill (e.g. Java, React, SQL) and press Enter"
                className="flex-1 h-9 px-3 text-sm bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted focus:outline-none focus:border-slate-500"
              />
              <Button type="button" variant="secondary" onClick={addSkill}>
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {form.technicalSkills.length === 0 ? (
                <span className="text-xs text-ink-muted">No skills added yet.</span>
              ) : (
                form.technicalSkills.map((skill) => (
                  <Badge key={skill} variant="neutral" className="gap-1.5 pr-1">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="hover:text-ink"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="GitHub URL"
              type="url"
              placeholder="https://github.com/username"
              value={form.githubUrl}
              onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
            />
            <Input
              label="LinkedIn URL"
              type="url"
              placeholder="https://linkedin.com/in/username"
              value={form.linkedinUrl}
              onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="brand" loading={saving}>
              <Save className="w-4 h-4" />
              Save profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
