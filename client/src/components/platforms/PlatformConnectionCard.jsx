import { useEffect, useState } from 'react';
import { CheckCircle2, Link2, ShieldCheck, Unplug } from 'lucide-react';
import { Card, CardHeader } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { platformService } from '../../services/platformService';

export function PlatformConnectionCard({
  connections,
  onConnected,
  onDisconnectRequest,
  notify,
}) {
  const [lcUsername, setLcUsername] = useState(connections?.leetcode?.username || '');
  const [cfHandle, setCfHandle] = useState(connections?.codeforces?.handle || '');
  const [verifying, setVerifying] = useState('');
  const [verifyFeedback, setVerifyFeedback] = useState({ leetcode: null, codeforces: null });
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLcUsername(connections?.leetcode?.username || '');
    setCfHandle(connections?.codeforces?.handle || '');
  }, [connections?.leetcode?.username, connections?.codeforces?.handle]);

  const handleVerify = async (platform) => {
    const username = (platform === 'leetcode' ? lcUsername : cfHandle).trim();
    if (!username) {
      setVerifyFeedback((prev) => ({
        ...prev,
        [platform]: { ok: false, message: 'Enter a username/handle first.' },
      }));
      return;
    }

    setVerifying(platform);
    setError('');
    try {
      const res = await platformService.verify(platform, username);
      const summaryText =
        platform === 'leetcode'
          ? `Verified · ${res.data.summary.totalSolved} solved`
          : `Verified · Rating ${res.data.summary.rating ?? 'Unrated'} (${res.data.summary.totalSolved} solved)`;
      setVerifyFeedback((prev) => ({
        ...prev,
        [platform]: { ok: true, message: summaryText },
      }));
    } catch (err) {
      setVerifyFeedback((prev) => ({
        ...prev,
        [platform]: { ok: false, message: err.message || 'Verification failed.' },
      }));
    } finally {
      setVerifying('');
    }
  };

  const handleConnect = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {};
    if (lcUsername.trim()) payload.leetcodeUsername = lcUsername.trim();
    if (cfHandle.trim()) payload.codeforcesHandle = cfHandle.trim();

    if (!payload.leetcodeUsername && !payload.codeforcesHandle) {
      setError('Enter at least one LeetCode username or Codeforces handle.');
      return;
    }

    setConnecting(true);
    try {
      const res = await platformService.connect(payload);
      notify('Platform profiles connected and synchronized.');
      setVerifyFeedback({ leetcode: null, codeforces: null });
      onConnected(res.data);
    } catch (err) {
      setError(err.message || 'Could not connect platform profile(s).');
      notify(err.message || 'Connection failed.', 'error');
    } finally {
      setConnecting(false);
    }
  };

  const lcConnected = connections?.leetcode?.connected;
  const cfConnected = connections?.codeforces?.connected;

  return (
    <Card>
      <CardHeader
        title="Connect Public Coding Profiles"
        description="Link your public LeetCode username and Codeforces handle using official & public endpoints"
        action={
          <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted bg-surface-secondary border border-border rounded-md px-2.5 py-1">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            No passwords or cookies required
          </span>
        }
      />

      <form onSubmit={handleConnect} className="mt-4 space-y-4">
        {error && (
          <div className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* LeetCode Field */}
          <div className="p-4 rounded-lg border border-border bg-surface-secondary/60 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">LeetCode Profile</span>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    connections?.leetcode?.status === 'error'
                      ? 'red'
                      : lcConnected
                        ? 'green'
                        : 'neutral'
                  }
                >
                  {connections?.leetcode?.status === 'error'
                    ? 'Sync Error'
                    : lcConnected
                      ? 'Connected'
                      : 'Not Connected'}
                </Badge>
                {lcConnected && (
                  <button
                    type="button"
                    onClick={() => onDisconnectRequest('leetcode')}
                    title="Disconnect LeetCode"
                    className="text-[11px] text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Unplug className="w-3 h-3" />
                    Disconnect
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label="LeetCode username"
                  placeholder="e.g. neal_wu"
                  value={lcUsername}
                  onChange={(e) => {
                    setLcUsername(e.target.value);
                    setVerifyFeedback((prev) => ({ ...prev, leetcode: null }));
                  }}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                loading={verifying === 'leetcode'}
                onClick={() => handleVerify('leetcode')}
              >
                Verify
              </Button>
            </div>

            {verifyFeedback.leetcode && (
              <p
                className={`text-[11px] flex items-center gap-1.5 ${
                  verifyFeedback.leetcode.ok
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {verifyFeedback.leetcode.ok && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{verifyFeedback.leetcode.message}</span>
              </p>
            )}
          </div>

          {/* Codeforces Field */}
          <div className="p-4 rounded-lg border border-border bg-surface-secondary/60 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">Codeforces Profile</span>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    connections?.codeforces?.status === 'error'
                      ? 'red'
                      : cfConnected
                        ? 'green'
                        : 'neutral'
                  }
                >
                  {connections?.codeforces?.status === 'error'
                    ? 'Sync Error'
                    : cfConnected
                      ? 'Connected'
                      : 'Not Connected'}
                </Badge>
                {cfConnected && (
                  <button
                    type="button"
                    onClick={() => onDisconnectRequest('codeforces')}
                    title="Disconnect Codeforces"
                    className="text-[11px] text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Unplug className="w-3 h-3" />
                    Disconnect
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label="Codeforces handle"
                  placeholder="e.g. tourist"
                  value={cfHandle}
                  onChange={(e) => {
                    setCfHandle(e.target.value);
                    setVerifyFeedback((prev) => ({ ...prev, codeforces: null }));
                  }}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                loading={verifying === 'codeforces'}
                onClick={() => handleVerify('codeforces')}
              >
                Verify
              </Button>
            </div>

            {verifyFeedback.codeforces && (
              <p
                className={`text-[11px] flex items-center gap-1.5 ${
                  verifyFeedback.codeforces.ok
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {verifyFeedback.codeforces.ok && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{verifyFeedback.codeforces.message}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-ink-muted">
            Public usernames are stored securely on your student profile and cached in MongoDB.
          </p>
          <Button type="submit" variant="brand" size="sm" loading={connecting}>
            <Link2 className="w-3.5 h-3.5" />
            {lcConnected || cfConnected ? 'Update & Sync Profiles' : 'Connect Profile'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
