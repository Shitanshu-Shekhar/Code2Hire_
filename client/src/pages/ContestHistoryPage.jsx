import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { platformService } from '../services/platformService';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { ContestHistorySection } from '../components/platforms/ContestHistorySection';

export function ContestHistoryPage() {
  const { notify } = useToast();
  const [contestsData, setContestsData] = useState(null);
  const [platformFilter, setPlatformFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadContests = useCallback(async (filter = platformFilter) => {
    setLoading(true);
    try {
      const res = await platformService.getContests(filter);
      setContestsData(res.data);
    } catch (err) {
      notify(err.message || 'Failed to load contest history.', 'error');
    } finally {
      setLoading(false);
    }
  }, [platformFilter, notify]);

  useEffect(() => {
    loadContests(platformFilter);
  }, [loadContests, platformFilter]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await platformService.sync('all');
      await loadContests(platformFilter);
      notify('Contest history refreshed.');
    } catch (err) {
      notify(err.message || 'Refresh failed.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-ink-muted mb-1">
            <Link to="/cp-hub" className="hover:text-ink inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              Competitive Hub
            </Link>
            <span>/</span>
            <span>Contest History</span>
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Unified Contest History
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Combined contest performance log across your connected LeetCode and Codeforces accounts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {contestsData?.connections?.lastSyncedAt && (
            <span className="text-[11px] font-mono text-ink-muted">
              Synced: {new Date(contestsData.connections.lastSyncedAt).toLocaleString()}
            </span>
          )}
          <Button size="sm" variant="brand" loading={syncing} onClick={handleSync}>
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Data
          </Button>
        </div>
      </div>

      <ContestHistorySection
        contestsData={contestsData}
        platformFilter={platformFilter}
        onFilterChange={setPlatformFilter}
        loading={loading}
      />
    </div>
  );
}
