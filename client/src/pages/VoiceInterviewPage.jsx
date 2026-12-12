import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Download,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  PhoneOff,
} from 'lucide-react';
import { voiceInterviewService } from '../services/voiceInterviewService';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const DEFAULT_VOICE_META = {
  interviewTypes: ['Technical', 'HR', 'Project-based', 'Resume-based', 'Mixed'],
  difficulties: ['Beginner', 'Intermediate', 'Advanced'],
  durations: [10, 15, 20, 30],
  resumes: [],
};

const TARGET_COMPANIES = [
  '',
  'Wissen Technology',
  'Amazon',
  'Microsoft',
  'Google',
  'Accenture',
  'Infosys',
  'TCS',
  'Cognizant',
];

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getSupportedAudioMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function buildVoiceReportMarkdown(bundle) {
  const { session, questions, answers, feedbacks } = bundle;
  const lines = [
    '# Code2Hire Voice AI Mock Interview Report',
    `- **Job Role:** ${session.jobRole}`,
    `- **Target Company:** ${session.targetCompany || 'General'}`,
    `- **Interview Type:** ${session.interviewType}`,
    `- **Difficulty:** ${session.difficulty}`,
    `- **Completed:** ${session.completedAt ? new Date(session.completedAt).toLocaleString() : 'In Progress'}`,
    `- **Overall Score:** ${session.overallScore ?? 0}%`,
    `- **Technical Knowledge:** ${session.summary?.technicalKnowledgeScore ?? 0}%`,
    `- **Communication:** ${session.summary?.communicationScore ?? 0}%`,
    `- **Completeness:** ${session.summary?.completenessScore ?? 0}%`,
    '',
    '## Overall Recommendation',
    session.summary?.recommendation || 'N/A',
    '',
    '## Previous Interview Comparison',
    session.summary?.previousComparison || 'N/A',
    '',
    '## Question-by-Question Transcripts & Evaluations',
  ];

  for (const q of questions) {
    const a = answers.find((ans) => ans.questionNumber === q.questionNumber);
    const fb = feedbacks.find((f) => f.questionNumber === q.questionNumber);
    lines.push(
      `### Question ${q.questionNumber} (${q.categoryTag}${q.isFollowUp ? ' · Follow-up' : ''})`,
      `**Prompt:** ${q.questionText}`,
      `**Spoken Transcript:** ${a?.transcript || 'Not answered'}`,
      fb ? `**Score:** ${fb.overallScore}/100` : '',
      fb ? `**Feedback:** ${fb.explanation}` : '',
      fb?.missingTechnicalPoints?.length
        ? `**Missing Technical Points:** ${fb.missingTechnicalPoints.join('; ')}`
        : '',
      fb?.betterSampleAnswer ? `**Suggested Sample Answer:** ${fb.betterSampleAnswer}` : '',
      ''
    );
  }

  return lines.filter((l) => l !== '').join('\n');
}

export function VoiceInterviewPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();

  const [meta, setMeta] = useState(DEFAULT_VOICE_META);
  const [sessions, setSessions] = useState([]);
  const [bundle, setBundle] = useState(null); // { session, questions, answers, feedbacks }

  const [config, setConfig] = useState({
    interviewType: searchParams.get('resumeId') ? 'Resume-based' : 'Technical',
    difficulty: 'Intermediate',
    targetCompany: 'Wissen Technology',
    jobRole: 'Software Engineer',
    totalQuestions: 5,
    durationMinutes: 15,
    resumeAnalysisId: searchParams.get('resumeId') || '',
  });

  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [endingEarly, setEndingEarly] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  // AI Speech (Text-to-Speech) state
  const [aiMuted, setAiMuted] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [stageHint, setStageHint] = useState('idle'); // 'ai_speaking' | 'ready_to_record' | 'recording' | 'paused' | 'recorded' | 'evaluating'

  // MediaRecorder + Web Audio Waveform state
  const [recordingState, setRecordingState] = useState('idle'); // 'idle' | 'recording' | 'paused' | 'recorded'
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [micError, setMicError] = useState('');

  // Authenticated audio playback URLs for saved answers
  const [savedAudioUrls, setSavedAudioUrls] = useState({});

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const canvasRef = useRef(null);
  const lastSpokenKeyRef = useRef('');

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsAiSpeaking(false);
  }, []);

  const releaseMediaResources = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    mediaRecorderRef.current = null;

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const resetRecordedDraft = useCallback(() => {
    setRecordedBlob(null);
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setRecordingSeconds(0);
    setRecordingState('idle');
    setMicError('');
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
      releaseMediaResources();
    };
  }, [stopSpeech, releaseMediaResources]);

  useEffect(() => {
    (async () => {
      try {
        const [metaRes, listRes] = await Promise.all([
          voiceInterviewService.getMeta(),
          voiceInterviewService.listSessions(),
        ]);
        setMeta(metaRes.data);
        setSessions(listRes.data.sessions);

        const reqSession = searchParams.get('session');
        if (reqSession) {
          const detail = await voiceInterviewService.getSession(reqSession);
          setBundle(detail.data);
        }
      } catch {
        // ignore initial load error
      }
    })();
  }, []);

  // Speak question aloud via Web Speech API
  const speakQuestion = useCallback(
    (text) => {
      if (!text) return;
      if (aiMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsAiSpeaking(false);
        setStageHint('ready_to_record');
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.startsWith('en') && v.localService) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 0.98;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsAiSpeaking(true);
        setStageHint('ai_speaking');
      };
      utterance.onend = () => {
        setIsAiSpeaking(false);
        setStageHint((curr) => (curr === 'recording' ? 'recording' : 'ready_to_record'));
      };
      utterance.onerror = () => {
        setIsAiSpeaking(false);
        setStageHint('ready_to_record');
      };

      setIsAiSpeaking(true);
      setStageHint('ai_speaking');
      window.speechSynthesis.speak(utterance);
    },
    [aiMuted]
  );

  const activeSession = bundle?.session || null;
  const activeQuestion =
    activeSession?.status === 'in_progress'
      ? bundle?.questions?.find((q) => {
          const ans = bundle?.answers?.find((a) => a.questionNumber === q.questionNumber);
          return !ans?.answeredAt;
        }) || null
      : null;

  // Auto-speak when a new unanswered question appears
  useEffect(() => {
    if (!activeSession || activeSession.status !== 'in_progress' || !activeQuestion) return;
    const key = `${activeSession._id}-${activeQuestion.questionNumber}`;
    if (lastSpokenKeyRef.current !== key) {
      lastSpokenKeyRef.current = key;
      speakQuestion(activeQuestion.questionText);
    }
  }, [activeSession, activeQuestion, speakQuestion]);

  // Draw live waveform on canvas when recording
  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      if (!analyserRef.current) return;
      animFrameRef.current = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const barCount = 36;
      const step = Math.max(1, Math.floor(bufferLength / barCount));
      const barWidth = Math.max(3, (width - (barCount - 1) * 4) / barCount);

      for (let i = 0; i < barCount; i += 1) {
        const value = dataArray[i * step] || 0;
        const barHeight = Math.max(4, (value / 255) * (height - 8));
        const x = i * (barWidth + 4);
        const y = (height - barHeight) / 2;

        ctx.fillStyle = document.documentElement.classList.contains('dark') ? '#E5E5E5' : '#3B82F6';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }
    };

    renderFrame();
  }, []);

  const startRecording = async () => {
    setMicError('');
    setError('');
    stopSpeech();

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Your browser does not support microphone recording via MediaRecorder.');
      return;
    }

    resetRecordedDraft();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = getSupportedAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: finalType });
        if (blob.size > 0) {
          setRecordedBlob(blob);
          setRecordedUrl(URL.createObjectURL(blob));
          setRecordingState('recorded');
          setStageHint('recorded');
        } else {
          setRecordingState('idle');
          setStageHint('ready_to_record');
        }
        releaseMediaResources();
      };

      // Setup Web Audio AnalyserNode for live voice waveform
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;
      }

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecordingState('recording');
      setStageHint('recording');
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      drawWaveform();
    } catch (err) {
      releaseMediaResources();
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicError(
          'Microphone permission was denied. Allow microphone access in your browser address bar and try again.'
        );
      } else if (err.name === 'NotFoundError') {
        setMicError('No microphone device was detected on this machine.');
      } else {
        setMicError(err.message || 'Could not start microphone recording.');
      }
    }
  };

  const pauseRecording = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state === 'recording') {
      rec.pause();
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      setRecordingState('paused');
      setStageHint('paused');
    }
  };

  const resumeRecording = () => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state === 'paused') {
      rec.resume();
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
      drawWaveform();
      setRecordingState('recording');
      setStageHint('recording');
    }
  };

  const stopRecording = () => {
    const rec = mediaRecorderRef.current;
    if (rec && (rec.state === 'recording' || rec.state === 'paused')) {
      rec.stop();
    }
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    setError('');
    setStarting(true);
    resetRecordedDraft();
    stopSpeech();
    try {
      const res = await voiceInterviewService.startSession({
        ...config,
        totalQuestions: Number(config.totalQuestions),
        durationMinutes: Number(config.durationMinutes),
        resumeAnalysisId: config.resumeAnalysisId || undefined,
      });
      setBundle(res.data);
      setSessions((prev) => [res.data.session, ...prev]);
      setSearchParams({ session: res.data.session._id });
      lastSpokenKeyRef.current = '';
      notify('Voice mock interview started.');
    } catch (err) {
      setError(err.message || 'Failed to start voice interview.');
      notify(err.message || 'Failed to start voice interview.', 'error');
    } finally {
      setStarting(false);
    }
  };

  const handleSelectSession = async (sessionId) => {
    setError('');
    resetRecordedDraft();
    stopSpeech();
    releaseMediaResources();
    try {
      const res = await voiceInterviewService.getSession(sessionId);
      setBundle(res.data);
      setSearchParams({ session: sessionId });
    } catch (err) {
      notify(err.message || 'Could not load interview session.', 'error');
    }
  };

  const handleSubmitSpokenAnswer = async () => {
    if (!activeSession || !activeQuestion || !recordedBlob) return;
    setError('');
    setSubmitting(true);
    setStageHint('evaluating');

    try {
      const ext = recordedBlob.type.includes('mp4')
        ? 'm4a'
        : recordedBlob.type.includes('ogg')
          ? 'ogg'
          : recordedBlob.type.includes('wav')
            ? 'wav'
            : 'webm';

      const formData = new FormData();
      formData.append('audio', recordedBlob, `q${activeQuestion.questionNumber}.${ext}`);
      formData.append('questionNumber', String(activeQuestion.questionNumber));
      formData.append('durationSeconds', String(recordingSeconds));

      const res = await voiceInterviewService.submitAudioAnswer(activeSession._id, formData);
      setBundle(res.data);
      setSessions((prev) =>
        prev.map((s) => (s._id === res.data.session._id ? res.data.session : s))
      );
      resetRecordedDraft();
      notify(
        res.data.session.status === 'completed'
          ? 'Voice interview completed! Full report ready.'
          : 'Answer transcribed and evaluated. Next question ready.'
      );
    } catch (err) {
      setError(err.message || 'Audio transcription or AI evaluation failed. Please retry or re-record.');
      setStageHint('recorded');
      notify(err.message || 'Voice evaluation failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndInterviewEarly = async () => {
    if (!activeSession) return;
    setEndingEarly(true);
    stopSpeech();
    releaseMediaResources();
    resetRecordedDraft();
    try {
      const res = await voiceInterviewService.completeEarly(activeSession._id);
      setBundle(res.data);
      setSessions((prev) =>
        prev.map((s) => (s._id === res.data.session._id ? res.data.session : s))
      );
      setEndConfirmOpen(false);
      notify('Voice interview ended and report generated.', 'info');
    } catch (err) {
      notify(err.message || 'Failed to finalize interview.', 'error');
    } finally {
      setEndingEarly(false);
    }
  };

  const handleDeleteSession = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await voiceInterviewService.deleteSession(deleteTarget._id);
      setSessions((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      if (activeSession?._id === deleteTarget._id) {
        setBundle(null);
        setSearchParams({});
        resetRecordedDraft();
      }
      notify('Voice interview deleted.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message || 'Failed to delete session.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const loadSavedAudioPlayback = async (questionNumber) => {
    if (!activeSession) return;
    const key = `${activeSession._id}-${questionNumber}`;
    if (savedAudioUrls[key]) return;
    try {
      const url = await voiceInterviewService.fetchAudioBlobUrl(activeSession._id, questionNumber);
      setSavedAudioUrls((prev) => ({ ...prev, [key]: url }));
    } catch (err) {
      notify(err.message || 'Audio file unavailable.', 'error');
    }
  };

  const handleDownloadReport = () => {
    if (!bundle) return;
    const md = buildVoiceReportMarkdown(bundle);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code2hire-voice-interview-${bundle.session._id.slice(-6)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Voice interview report downloaded.');
  };

  const answeredCount = bundle?.answers?.filter((a) => Boolean(a.answeredAt)).length || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-ink">
              AI Voice Mock Interview
            </h1>
            <Badge variant="blue">Real-Time Mic + Adaptive AI</Badge>
          </div>
          <p className="text-xs text-ink-secondary mt-1">
            Speak your answers into your microphone. The AI interviewer reads questions aloud,
            transcribes your voice, evaluates technical depth, and asks adaptive follow-ups.
          </p>
        </div>

        {activeSession && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              stopSpeech();
              releaseMediaResources();
              resetRecordedDraft();
              setBundle(null);
              setSearchParams({});
            }}
          >
            New Setup / History
          </Button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* A. Setup Screen + History when no active bundle */}
      {!bundle ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-7">
            <CardHeader
              title="Voice Interview Setup"
              description="Configure role, company focus, difficulty, and optional resume context"
            />

            <form onSubmit={handleStartSession} className="space-y-4 mt-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Interview type"
                  value={config.interviewType}
                  onChange={(e) => setConfig((p) => ({ ...p, interviewType: e.target.value }))}
                >
                  {meta.interviewTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>

                <Select
                  label="Difficulty"
                  value={config.difficulty}
                  onChange={(e) => setConfig((p) => ({ ...p, difficulty: e.target.value }))}
                >
                  {meta.difficulties.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Target company"
                  value={config.targetCompany}
                  onChange={(e) => setConfig((p) => ({ ...p, targetCompany: e.target.value }))}
                >
                  {TARGET_COMPANIES.map((c) => (
                    <option key={c || 'general'} value={c}>
                      {c || 'General Software Engineering'}
                    </option>
                  ))}
                </Select>

                <Input
                  label="Job role"
                  required
                  value={config.jobRole}
                  onChange={(e) => setConfig((p) => ({ ...p, jobRole: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Number of questions"
                  value={config.totalQuestions}
                  onChange={(e) => setConfig((p) => ({ ...p, totalQuestions: Number(e.target.value) }))}
                >
                  {[3, 5, 7].map((n) => (
                    <option key={n} value={n}>
                      {n} questions
                    </option>
                  ))}
                </Select>

                <Select
                  label="Interview duration"
                  value={config.durationMinutes}
                  onChange={(e) => setConfig((p) => ({ ...p, durationMinutes: Number(e.target.value) }))}
                >
                  {meta.durations.map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </Select>
              </div>

              <Select
                label="Attach analyzed resume (optional — enables Resume-to-Interview questions)"
                value={config.resumeAnalysisId}
                onChange={(e) => setConfig((p) => ({ ...p, resumeAnalysisId: e.target.value }))}
              >
                <option value="">No resume attached</option>
                {meta.resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.fileName} — {r.targetRole} ({r.compatibilityScore}%)
                  </option>
                ))}
              </Select>

              <div className="pt-2">
                <Button type="submit" variant="brand" size="lg" loading={starting} className="w-full">
                  <Mic className="w-4 h-4" />
                  {starting ? 'Preparing AI Interviewer...' : 'Start Voice Interview'}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader
              title="Voice Interview History"
              description={`${sessions.length} recorded voice sessions`}
            />
            <div className="mt-4">
              {sessions.length === 0 ? (
                <EmptyState
                  icon={Mic}
                  title="No voice sessions yet"
                  description="Start a voice interview on the left to practice answering technical and behavioral questions aloud."
                />
              ) : (
                <div className="divide-y divide-border">
                  {sessions.map((s) => (
                    <div
                      key={s._id}
                      onClick={() => handleSelectSession(s._id)}
                      className="py-3 px-2 -mx-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer hover:bg-surface-secondary transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">
                          {s.interviewType} · {s.targetCompany || s.jobRole}
                        </p>
                        <p className="text-[11px] text-ink-muted truncate">
                          {s.difficulty} · {new Date(s.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {s.status === 'completed' ? (
                          <Badge variant="green">{s.overallScore}%</Badge>
                        ) : (
                          <Badge variant="amber">In Progress</Badge>
                        )}
                        <button
                          type="button"
                          aria-label="Delete voice interview"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(s);
                          }}
                          className="p-1 text-ink-muted hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      ) : activeSession.status === 'in_progress' && activeQuestion ? (
        /* B, C, D. Live Video-Conferencing Voice Interview Studio */
        <div className="space-y-5">
          {/* Progress Header */}
          <Card padding="p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {activeSession.interviewType} Voice Interview
                  </span>
                  <Badge variant="blue">{activeSession.difficulty}</Badge>
                  {activeSession.targetCompany && (
                    <Badge variant="neutral">{activeSession.targetCompany}</Badge>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  Role: {activeSession.jobRole} · Question {activeQuestion.questionNumber} of{' '}
                  {activeSession.totalQuestions}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const next = !aiMuted;
                    setAiMuted(next);
                    if (next) stopSpeech();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-ink-secondary hover:text-ink hover:bg-surface-secondary"
                >
                  {aiMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {aiMuted ? 'AI Muted' : 'AI Voice On'}
                </button>

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setEndConfirmOpen(true)}
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  End Interview
                </Button>
              </div>
            </div>
            <ProgressBar
              value={answeredCount}
              max={activeSession.totalQuestions}
              className="mt-3"
            />
          </Card>

          {/* Main Studio Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* AI Interviewer Panel (Clean White & Blue Studio Card) */}
            <Card className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center border transition-all ${
                      isAiSpeaking
                        ? 'bg-accent-subtle border-accent ring-4 ring-blue-500/15 dark:ring-white/10'
                        : 'bg-accent-subtle/70 border-accent-border'
                    }`}
                  >
                    <Bot className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">Code2Hire AI Interviewer</p>
                    <p className="text-xs font-medium text-accent">
                      {isAiSpeaking
                        ? 'Speaking question aloud...'
                        : stageHint === 'recording'
                          ? 'Listening to your spoken response...'
                          : stageHint === 'evaluating'
                            ? 'Transcribing & evaluating your answer...'
                            : 'Ready for your spoken response'}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => speakQuestion(activeQuestion.questionText)}
                  disabled={aiMuted}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Replay Question
                </Button>
              </div>

              <div className="space-y-3 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-accent-subtle text-accent border border-accent-border text-[11px] font-mono font-medium">
                    QUESTION {activeQuestion.questionNumber} / {activeSession.totalQuestions}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-tertiary text-ink-secondary border border-border text-[11px]">
                    {activeQuestion.categoryTag}
                  </span>
                  {activeQuestion.isFollowUp && (
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-[#D6B45A]/10 dark:text-[#D6B45A] dark:border-[#D6B45A]/30 text-[11px]">
                      Adaptive Follow-up
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-semibold text-ink leading-relaxed">
                  {activeQuestion.questionText}
                </h2>

                {activeQuestion.adaptiveReason && (
                  <p className="text-xs text-ink-secondary">
                    Interviewer focus: {activeQuestion.adaptiveReason}
                  </p>
                )}
              </div>

              {/* Live Audio Waveform Canvas */}
              <div className="rounded-lg bg-surface-secondary border border-border p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                  <span>
                    {recordingState === 'recording'
                      ? 'LIVE MICROPHONE INPUT'
                      : recordingState === 'paused'
                        ? 'RECORDING PAUSED'
                        : recordingState === 'recorded'
                          ? 'AUDIO CAPTURED — READY FOR PLAYBACK OR SUBMIT'
                          : 'MICROPHONE STANDBY'}
                  </span>
                  <span className="text-ink font-semibold">{formatSeconds(recordingSeconds)}</span>
                </div>

                <canvas
                  ref={canvasRef}
                  width={480}
                  height={64}
                  className="w-full h-16 rounded"
                />
              </div>
            </Card>

            {/* Candidate Microphone Controls Panel */}
            <Card className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <CardHeader
                  title="Your Spoken Response"
                  description="Answer by speaking clearly into your microphone"
                />

                {micError && (
                  <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 flex items-start gap-2">
                    <MicOff className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{micError}</span>
                  </div>
                )}

                {/* Recording Controls */}
                <div className="p-4 rounded-xl border border-border bg-surface-secondary/60 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-secondary font-medium">Recording Status</span>
                    <Badge
                      variant={
                        recordingState === 'recording'
                          ? 'red'
                          : recordingState === 'paused'
                            ? 'amber'
                            : recordingState === 'recorded'
                              ? 'green'
                              : 'neutral'
                      }
                    >
                      {recordingState === 'recording'
                        ? `Recording · ${formatSeconds(recordingSeconds)}`
                        : recordingState === 'paused'
                          ? `Paused · ${formatSeconds(recordingSeconds)}`
                          : recordingState === 'recorded'
                            ? `Recorded · ${formatSeconds(recordingSeconds)}`
                            : 'Ready'}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(recordingState === 'idle' || recordingState === 'recorded') && (
                      <Button
                        variant="brand"
                        onClick={startRecording}
                        disabled={submitting}
                        className="flex-1"
                      >
                        {recordingState === 'recorded' ? (
                          <>
                            <RotateCcw className="w-4 h-4" />
                            Re-record Answer
                          </>
                        ) : (
                          <>
                            <Mic className="w-4 h-4" />
                            Start Recording
                          </>
                        )}
                      </Button>
                    )}

                    {recordingState === 'recording' && (
                      <>
                        <Button variant="secondary" onClick={pauseRecording} className="flex-1">
                          <Pause className="w-4 h-4" />
                          Pause
                        </Button>
                        <Button variant="danger" onClick={stopRecording} className="flex-1">
                          <Square className="w-4 h-4" />
                          Stop
                        </Button>
                      </>
                    )}

                    {recordingState === 'paused' && (
                      <>
                        <Button variant="brand" onClick={resumeRecording} className="flex-1">
                          <Play className="w-4 h-4" />
                          Resume
                        </Button>
                        <Button variant="danger" onClick={stopRecording} className="flex-1">
                          <Square className="w-4 h-4" />
                          Stop
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Audio Playback before Submission */}
                {recordedUrl && (
                  <div className="p-3.5 rounded-xl border border-border bg-surface space-y-2">
                    <p className="text-xs font-medium text-ink">Preview Recorded Answer</p>
                    <audio controls src={recordedUrl} className="w-full h-9" />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border space-y-2.5">
                <Button
                  variant="brand"
                  size="lg"
                  loading={submitting}
                  disabled={!recordedBlob || recordingState === 'recording' || recordingState === 'paused'}
                  onClick={handleSubmitSpokenAnswer}
                  className="w-full"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? 'Transcribing & Evaluating with Gemini...'
                    : 'Submit Spoken Answer'}
                </Button>
                <p className="text-[11px] text-ink-muted text-center">
                  Your audio is transcribed &amp; graded securely on the backend—no fake evaluation.
                </p>
              </div>
            </Card>
          </div>

          {/* Latest Feedback Card if previous questions already answered */}
          {bundle.feedbacks?.length > 0 && (
            <Card>
              <CardHeader
                title={`Previous Answer Evaluation (Question ${bundle.feedbacks[bundle.feedbacks.length - 1].questionNumber})`}
                description="Live rubric breakdown before your current question"
                action={
                  <Badge variant="blue">
                    {bundle.feedbacks[bundle.feedbacks.length - 1].overallScore} / 100
                  </Badge>
                }
              />
              <p className="text-xs text-ink-secondary mt-3 leading-relaxed">
                {bundle.feedbacks[bundle.feedbacks.length - 1].explanation}
              </p>
            </Card>
          )}
        </div>
      ) : (
        /* G. Voice Interview Completion Report */
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-ink">
                    {activeSession.interviewType} Voice Interview Report
                  </h2>
                  <Badge variant="green">Completed</Badge>
                  {activeSession.targetCompany && (
                    <Badge variant="neutral">{activeSession.targetCompany}</Badge>
                  )}
                </div>
                <p className="text-xs text-ink-muted mt-1">
                  Role: {activeSession.jobRole} · Difficulty: {activeSession.difficulty} ·{' '}
                  {activeSession.completedAt
                    ? new Date(activeSession.completedAt).toLocaleString()
                    : ''}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[11px] text-ink-muted uppercase">Overall Score</p>
                  <p className="text-2xl font-bold font-mono text-ink">
                    {activeSession.overallScore ?? 0}%
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={handleDownloadReport}>
                  <Download className="w-3.5 h-3.5" />
                  Download Report
                </Button>
              </div>
            </div>

            {activeSession.summary && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
                  {[
                    {
                      label: 'Technical Knowledge',
                      val: activeSession.summary.technicalKnowledgeScore ?? 0,
                    },
                    {
                      label: 'Communication Clarity',
                      val: activeSession.summary.communicationScore ?? 0,
                    },
                    {
                      label: 'Answer Completeness',
                      val: activeSession.summary.completenessScore ?? 0,
                    },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-xl border border-border bg-surface-secondary/50"
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-ink-secondary">{m.label}</span>
                        <span className="font-mono font-semibold text-ink">{m.val}%</span>
                      </div>
                      <ProgressBar value={m.val} />
                    </div>
                  ))}
                </div>

                <div className="mt-5 p-4 rounded-xl border border-border bg-surface-secondary/40 space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-ink">Interviewer Recommendation</p>
                    <p className="text-ink-secondary mt-1 leading-relaxed">
                      {activeSession.summary.recommendation}
                    </p>
                  </div>
                  {activeSession.summary.previousComparison && (
                    <div className="pt-2 border-t border-border">
                      <p className="font-semibold text-ink">Previous Interview Comparison</p>
                      <p className="text-ink-secondary mt-1">
                        {activeSession.summary.previousComparison}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5 text-xs">
                  <div className="p-4 rounded-xl border border-border">
                    <p className="font-semibold text-ink mb-2">Strongest Answers</p>
                    <ul className="space-y-1.5 text-ink-secondary">
                      {activeSession.summary.strongestAnswers?.length > 0 ? (
                        activeSession.summary.strongestAnswers.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-ink-muted">None highlighted</li>
                      )}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-border">
                    <p className="font-semibold text-ink mb-2">Weakest / Incomplete</p>
                    <ul className="space-y-1.5 text-ink-secondary">
                      {[
                        ...(activeSession.summary.weakestAnswers || []),
                        ...(activeSession.summary.incorrectOrIncomplete || []),
                      ].length > 0 ? (
                        [
                          ...(activeSession.summary.weakestAnswers || []),
                          ...(activeSession.summary.incorrectOrIncomplete || []),
                        ].map((item, i) => <li key={i}>• {item}</li>)
                      ) : (
                        <li className="text-ink-muted">No major gaps flagged</li>
                      )}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-border">
                    <p className="font-semibold text-ink mb-2">Topics to Revise</p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeSession.summary.recommendedTopicsToRevise?.length > 0 ? (
                        activeSession.summary.recommendedTopicsToRevise.map((t) => (
                          <Badge key={t} variant="amber">
                            {t}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-ink-muted">None</span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </Card>

          {/* Complete Question & Transcript History */}
          <div className="space-y-4">
            {bundle.questions.map((q) => {
              const ans = bundle.answers.find((a) => a.questionNumber === q.questionNumber);
              const fb = bundle.feedbacks.find((f) => f.questionNumber === q.questionNumber);
              const audioKey = `${activeSession._id}-${q.questionNumber}`;
              const playbackUrl = savedAudioUrls[audioKey];

              return (
                <Card key={q._id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-ink-muted">
                          QUESTION {q.questionNumber}
                        </span>
                        <Badge variant="neutral">{q.categoryTag}</Badge>
                        {q.isFollowUp && <Badge variant="blue">Adaptive Follow-up</Badge>}
                      </div>
                      <h3 className="text-sm font-semibold text-ink mt-1">{q.questionText}</h3>
                    </div>
                    {fb && (
                      <Badge variant={fb.overallScore >= 70 ? 'green' : 'amber'}>
                        {fb.overallScore} / 100
                      </Badge>
                    )}
                  </div>

                  {ans?.transcript && (
                    <div className="p-3.5 rounded-xl border border-border bg-surface-secondary/50 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono text-ink-muted">
                          SPOKEN TRANSCRIPT
                        </span>
                        {ans.audioMetadata?.fileKey && !playbackUrl && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => loadSavedAudioPlayback(q.questionNumber)}
                          >
                            <Play className="w-3.5 h-3.5" />
                            Load Audio Recording
                          </Button>
                        )}
                      </div>
                      <p className="text-ink leading-relaxed">{ans.transcript}</p>
                      {playbackUrl && <audio controls src={playbackUrl} className="w-full h-9 pt-1" />}
                    </div>
                  )}

                  {fb && (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px]">
                        <div className="p-2 rounded border border-border">
                          Correctness: {fb.technicalCorrectness}/10
                        </div>
                        <div className="p-2 rounded border border-border">
                          Clarity: {fb.conceptClarity}/10
                        </div>
                        <div className="p-2 rounded border border-border">
                          Relevance: {fb.relevance}/10
                        </div>
                        <div className="p-2 rounded border border-border">
                          Speech: {fb.communicationClarity}/10
                        </div>
                        <div className="p-2 rounded border border-border">
                          Structure: {fb.answerStructure}/10
                        </div>
                      </div>

                      <p className="text-ink-secondary leading-relaxed">
                        <strong className="text-ink">Feedback: </strong>
                        {fb.explanation}
                      </p>

                      {fb.speechCharacteristicsNote && (
                        <p className="text-ink-muted">
                          <strong className="text-ink-secondary">Speech observation: </strong>
                          {fb.speechCharacteristicsNote}
                        </p>
                      )}

                      {fb.missingTechnicalPoints?.length > 0 && (
                        <div>
                          <strong className="text-ink">Missing technical points:</strong>
                          <ul className="mt-1 space-y-1 text-ink-secondary">
                            {fb.missingTechnicalPoints.map((pt, idx) => (
                              <li key={idx}>• {pt}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {fb.betterSampleAnswer && (
                        <div className="p-3 rounded-lg border border-border bg-surface-secondary/40">
                          <strong className="text-ink">Suggested strong answer:</strong>
                          <p className="text-ink-secondary mt-1 leading-relaxed">
                            {fb.betterSampleAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmModal
        open={endConfirmOpen}
        onClose={() => setEndConfirmOpen(false)}
        onConfirm={handleEndInterviewEarly}
        loading={endingEarly}
        title="End voice interview now?"
        description="Your answered questions will be compiled into a final completion report."
        confirmLabel="End & Generate Report"
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteSession}
        loading={deleting}
        title="Delete voice interview?"
        description="This permanently removes the session, transcripts, feedback, and recorded audio files."
        confirmLabel="Delete Session"
      />
    </div>
  );
}
