import { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
} from 'lucide-react';
import { learningService } from '../services/learningService';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { CourseResourceCard } from '../components/learning/CourseResourceCard';
import { CompanySheetsSection } from '../components/learning/CompanySheetsSection';

const HUB_TABS = [
  { id: 'sheets', label: 'Company DSA Sheets', icon: Code2 },
  { id: 'dsa-videos', label: 'DSA Video Learning', icon: PlayCircle },
  { id: 'system-design', label: 'System Design', icon: Layers },
  { id: 'core-cs', label: 'Core CS Subjects', icon: Cpu },
  { id: 'saved', label: 'Bookmarks & Topic Stats', icon: Bookmark },
];

export function PlacementLearningHubPage() {
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState('sheets');
  const [dsaLangTab, setDsaLangTab] = useState('Java');
  const [courseSearch, setCourseSearch] = useState('');

  const [sheetFilters, setSheetFilters] = useState({
    company: '',
    companySearch: '',
    topic: '',
    difficulty: '',
    status: '',
    search: '',
  });

  const [hubData, setHubData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');

  const loadHub = useCallback(async () => {
    setError('');
    try {
      const res = await learningService.getOverview({
        company: sheetFilters.company,
        topic: sheetFilters.topic,
        difficulty: sheetFilters.difficulty,
        status: sheetFilters.status,
        search: sheetFilters.search,
      });
      setHubData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load Placement Learning Hub.');
    } finally {
      setLoading(false);
    }
  }, [
    sheetFilters.company,
    sheetFilters.topic,
    sheetFilters.difficulty,
    sheetFilters.status,
    sheetFilters.search,
  ]);

  useEffect(() => {
    loadHub();
  }, [loadHub]);

  const handleFilterChange = (field, value) => {
    setSheetFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setSheetFilters({
      company: '',
      companySearch: '',
      topic: '',
      difficulty: '',
      status: '',
      search: '',
    });
  };

  const handleQuestionStatusChange = async (questionId, status) => {
    setBusyKey(questionId);
    try {
      await learningService.updateQuestionStatus(questionId, status);
      await loadHub();
      notify(`Marked problem as ${status}.`);
    } catch (err) {
      notify(err.message || 'Could not update problem status.', 'error');
    } finally {
      setBusyKey('');
    }
  };

  const handleToggleQuestionBookmark = async (questionId) => {
    setBusyKey(questionId);
    try {
      const res = await learningService.toggleQuestionBookmark(questionId);
      await loadHub();
      notify(res.data.isBookmarked ? 'Problem bookmarked.' : 'Removed bookmark.');
    } catch (err) {
      notify(err.message || 'Could not update bookmark.', 'error');
    } finally {
      setBusyKey('');
    }
  };

  const handleUpdateCourseProgress = async (resourceId, payload) => {
    setBusyKey(resourceId);
    try {
      await learningService.updateCourseProgress(resourceId, payload);
      await loadHub();
      notify('Learning progress saved.');
    } catch (err) {
      notify(err.message || 'Failed to update course progress.', 'error');
    } finally {
      setBusyKey('');
    }
  };

  const handleToggleCourseBookmark = async (resourceId) => {
    setBusyKey(resourceId);
    try {
      const res = await learningService.toggleCourseBookmark(resourceId);
      await loadHub();
      notify(res.data.isBookmarked ? 'Resource bookmarked.' : 'Removed bookmark.');
    } catch (err) {
      notify(err.message || 'Failed to toggle bookmark.', 'error');
    } finally {
      setBusyKey('');
    }
  };

  const filterCoursesBySearch = (list = []) => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.subject || '').toLowerCase().includes(q) ||
        (item.attribution || '').toLowerCase().includes(q)
    );
  };

  const stats = hubData?.statistics;
  const continueItem = hubData?.continueLearning;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Placement Learning Hub
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Centralized company-wise DSA sheets, Java &amp; C++ playlists, System Design, and Core CS courses with persistent progress.
          </p>
        </div>

        <Badge variant="blue">MongoDB Synced Learning</Badge>
      </div>

      {error && (
        <div className="p-3 rounded-md border border-error-border bg-error-subtle text-xs text-error-ink">
          {error}
        </div>
      )}

      {/* Top Real Statistics */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>DSA Sheet Progress</span>
              <CheckCircle2 className="w-4 h-4 text-accent" />
            </div>
            <p className="text-2xl font-bold font-mono text-ink mt-1.5">
              {stats.solvedSheetCount}
              <span className="text-sm font-normal text-ink-muted">
                {' '}
                / {stats.totalSheetQuestions}
              </span>
            </p>
            <ProgressBar value={stats.overallSheetPercent} className="mt-2.5" />
          </Card>

          <Card>
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>Revision Queue</span>
              <RotateCcw className="w-4 h-4 text-warning-ink" />
            </div>
            <p className="text-2xl font-bold font-mono text-ink mt-1.5">
              {stats.revisionSheetCount}
            </p>
            <p className="text-[11px] text-ink-muted mt-2">Problems marked for revision</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>Courses Completed</span>
              <BookOpen className="w-4 h-4 text-accent" />
            </div>
            <p className="text-2xl font-bold font-mono text-ink mt-1.5">
              {stats.coursesCompleted}
              <span className="text-sm font-normal text-ink-muted"> / {stats.totalCourses}</span>
            </p>
            <p className="text-[11px] text-ink-muted mt-2">
              {stats.coursesInProgress} currently in progress
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>Saved Bookmarks</span>
              <Bookmark className="w-4 h-4 text-warning-ink" />
            </div>
            <p className="text-2xl font-bold font-mono text-ink mt-1.5">
              {stats.bookmarkedResourcesCount + stats.bookmarkedQuestionsCount}
            </p>
            <p className="text-[11px] text-ink-muted mt-2">
              {stats.bookmarkedQuestionsCount} problems · {stats.bookmarkedResourcesCount} courses
            </p>
          </Card>
        </div>
      )}

      {/* Continue Learning Banner */}
      {hubData && (
        <Card className="border-accent-border bg-accent-subtle/40">
          {continueItem ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Badge variant="blue">Continue Learning</Badge>
                <h2 className="text-sm font-semibold text-ink mt-2">{continueItem.title}</h2>
                <p className="text-xs text-ink-secondary mt-0.5">
                  {continueItem.subtitle} · Last updated{' '}
                  {continueItem.updatedAt
                    ? new Date(continueItem.updatedAt).toLocaleString()
                    : 'recently'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a href={continueItem.url} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="brand">
                    Resume Externally
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-ink">Continue Learning</p>
                <p className="text-ink-muted mt-0.5">
                  You haven&apos;t tracked any course modules or solved a company problem yet. Pick any resource below to start building real progress.
                </p>
              </div>
              <Badge variant="neutral">0% started</Badge>
            </div>
          )}
        </Card>
      )}

      {/* Primary Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border">
        {HUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-t-md border-b-2 transition-colors whitespace-nowrap ${
                active
                  ? 'border-accent text-accent bg-accent-subtle/50'
                  : 'border-transparent text-ink-secondary hover:text-ink hover:bg-surface-secondary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Course Search Bar for video sections */}
      {['dsa-videos', 'system-design', 'core-cs'].includes(activeTab) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {activeTab === 'dsa-videos' ? (
            <div className="inline-flex p-1 rounded-lg border border-border bg-surface-secondary">
              {['Java', 'C++'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setDsaLangTab(lang)}
                  className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    dsaLangTab === lang
                      ? 'bg-accent text-accent-ink shadow-sm'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {lang} DSA Track
                </button>
              ))}
            </div>
          ) : (
            <div />
          )}

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Search playlists or subjects..."
              className="w-full h-9 pl-8 pr-3 text-xs bg-surface text-ink border border-border rounded-md placeholder:text-ink-muted hover:border-border-strong focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/25 transition-colors"
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-lg border border-border bg-surface animate-pulse" />
      ) : (
        hubData && (
          <>
            {/* TAB 1: COMPANY-WISE DSA SHEETS */}
            {activeTab === 'sheets' && (
              <CompanySheetsSection
                externalRepositories={hubData.externalRepositories}
                companiesSummary={hubData.companiesSummary}
                sheetQuestions={hubData.sheetQuestions}
                filtersMeta={hubData.filtersMeta}
                filters={sheetFilters}
                onFilterChange={handleFilterChange}
                onResetFilters={handleResetFilters}
                onQuestionStatusChange={handleQuestionStatusChange}
                onToggleQuestionBookmark={handleToggleQuestionBookmark}
                onUpdateRepoProgress={handleUpdateCourseProgress}
                onToggleRepoBookmark={handleToggleCourseBookmark}
                busyKey={busyKey}
              />
            )}

            {/* TAB 2: DSA VIDEO LEARNING (JAVA / C++) */}
            {activeTab === 'dsa-videos' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    {dsaLangTab} Data Structures &amp; Algorithms Playlists
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Curated YouTube playlists with module-by-module completion tracking persisted in MongoDB.
                  </p>
                </div>

                {(() => {
                  const list =
                    dsaLangTab === 'Java'
                      ? filterCoursesBySearch(hubData.resources.javaDsa)
                      : filterCoursesBySearch(hubData.resources.cppDsa);
                  if (list.length === 0) {
                    return (
                      <EmptyState
                        title="No matching courses"
                        description="Clear the search filter to see all curated courses."
                      />
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {list.map((course) => (
                        <CourseResourceCard
                          key={course.id}
                          resource={course}
                          onUpdateProgress={handleUpdateCourseProgress}
                          onToggleBookmark={handleToggleCourseBookmark}
                          busyId={busyKey}
                        />
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 3: SYSTEM DESIGN */}
            {activeTab === 'system-design' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Low-Level &amp; High-Level System Design
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Master SOLID principles, design patterns, distributed scalability, and real architecture interviews.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filterCoursesBySearch(hubData.resources.systemDesign).map((course) => (
                    <CourseResourceCard
                      key={course.id}
                      resource={course}
                      onUpdateProgress={handleUpdateCourseProgress}
                      onToggleBookmark={handleToggleCourseBookmark}
                      busyId={busyKey}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: CORE CS SUBJECTS */}
            {activeTab === 'core-cs' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Core Computer Science Subjects
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Operating Systems, Computer Networks, Web Development, and DBMS playlists &amp; one-shot interview sessions.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filterCoursesBySearch(hubData.resources.coreCs).map((course) => (
                    <CourseResourceCard
                      key={course.id}
                      resource={course}
                      onUpdateProgress={handleUpdateCourseProgress}
                      onToggleBookmark={handleToggleCourseBookmark}
                      busyId={busyKey}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: BOOKMARKS & TOPIC STATS */}
            {activeTab === 'saved' && (
              <div className="space-y-6">
                {/* Bookmarked Video Courses & External Repositories */}
                <Card>
                  <CardHeader
                    title="Bookmarked Courses & Repositories"
                    description={`${hubData.bookmarks.resources.length} saved learning resource(s)`}
                  />
                  <div className="mt-4">
                    {hubData.bookmarks.resources.length === 0 ? (
                      <p className="text-xs text-ink-muted py-4 text-center">
                        No bookmarked courses yet. Click the bookmark icon on any video course or repository card.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {hubData.bookmarks.resources.map((course) => (
                          <CourseResourceCard
                            key={course.id}
                            resource={course}
                            onUpdateProgress={handleUpdateCourseProgress}
                            onToggleBookmark={handleToggleCourseBookmark}
                            busyId={busyKey}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </Card>

                {/* Bookmarked Company DSA Problems */}
                <Card>
                  <CardHeader
                    title="Bookmarked Sheet Problems"
                    description={`${hubData.bookmarks.questions.length} saved problem(s) synced with your global Bookmarks`}
                  />
                  <div className="mt-4">
                    {hubData.bookmarks.questions.length === 0 ? (
                      <p className="text-xs text-ink-muted py-4 text-center">
                        No bookmarked problems yet. Bookmark questions inside the Company DSA Sheets tab.
                      </p>
                    ) : (
                      <div className="divide-y divide-border text-xs">
                        {hubData.bookmarks.questions.map((q) => (
                          <div key={q._id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <a
                                href={q.problemUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-ink hover:text-accent hover:underline inline-flex items-center gap-1"
                              >
                                {q.title}
                                <ExternalLink className="w-3 h-3 text-ink-muted" />
                              </a>
                              <p className="text-[11px] text-ink-muted mt-0.5">
                                {q.topic} · Status: <span className="capitalize">{q.status}</span>
                              </p>
                            </div>
                            <DifficultyBadge difficulty={q.difficulty} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Card>

                {/* 15-Topic Progress Overview */}
                <Card>
                  <CardHeader
                    title="Topic-Wise Sheet Progress"
                    description="Live completion percentage across all 15 DSA categories"
                  />
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(hubData.topicProgress || []).map((tp) => (
                      <div
                        key={tp.topic}
                        className="p-3 rounded-lg border border-border bg-surface-secondary/60 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-ink">{tp.topic}</span>
                          <span className="font-mono text-ink-muted">
                            {tp.solved}/{tp.total} ({tp.progressPercent}%)
                          </span>
                        </div>
                        <ProgressBar value={tp.progressPercent} />
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
