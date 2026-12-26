import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { Button } from '../ui/Button';

const QUIZ_QUESTIONS = [
  {
    id: 'dsa',
    prompt: 'How many DSA interview problems have you solved consistently?',
    options: [
      { label: '0–20 problems', detail: 'Building core foundations', points: 6 },
      { label: '21–60 problems', detail: 'Covering Arrays & Strings', points: 12 },
      { label: '61–110 problems', detail: 'Strong core pattern coverage', points: 16 },
      { label: '110+ problems', detail: 'Practicing timed rounds', points: 20 },
    ],
  },
  {
    id: 'advanced',
    prompt: 'How comfortable are you with Trees, Graphs & Dynamic Programming?',
    options: [
      { label: 'Just getting started', detail: 'Reviewing recursion & basics', points: 5 },
      { label: 'Solve Easy & core Medium', detail: 'Working through BFS/DFS', points: 11 },
      { label: 'Handle most Mediums', detail: 'Working on DP transitions', points: 16 },
      { label: 'Interview-ready', detail: 'Solve under 35 minutes', points: 20 },
    ],
  },
  {
    id: 'core_cs',
    prompt: 'How prepared are your Core CS subjects (DBMS, OS, CN, OOP)?',
    options: [
      { label: 'Need full revision', detail: 'Haven’t revised fundamentals yet', points: 4 },
      { label: 'Know surface concepts', detail: 'Basic SQL & OOP only', points: 8 },
      { label: 'Good SQL & OOP', detail: 'Revising OS concurrency & CN', points: 12 },
      { label: 'Interview-confident', detail: 'Ready for conceptual deep dives', points: 15 },
    ],
  },
  {
    id: 'projects',
    prompt: 'What is the state of your engineering projects & System Design prep?',
    options: [
      { label: 'No flagship project yet', detail: 'Still exploring tutorials', points: 4 },
      { label: '1–2 starter projects', detail: 'Need stronger trade-off stories', points: 8 },
      { label: 'Deployed full-stack project', detail: 'Can explain API & DB choices', points: 12 },
      { label: 'Production-grade + Design', detail: 'Ready for architecture & LLD rounds', points: 15 },
    ],
  },
  {
    id: 'resume',
    prompt: 'Has your resume been audited for target roles & quantified impact?',
    options: [
      { label: 'Not updated recently', detail: 'Needs fresh projects & formatting', points: 4 },
      { label: 'Drafted, generic bullets', detail: 'Missing metrics or keywords', points: 8 },
      { label: 'Tailored to target role', detail: 'Needs ATS gap double-check', points: 12 },
      { label: 'Audited & role-aligned', detail: 'Strong impact bullets & skills', points: 15 },
    ],
  },
  {
    id: 'interview',
    prompt: 'Have you practiced timed technical and HR mock interviews?',
    options: [
      { label: '0 mock rounds yet', detail: 'Need baseline evaluation', points: 4 },
      { label: 'Completed 1–2 rounds', detail: 'Building clarity under pressure', points: 8 },
      { label: 'Practiced 3+ mock rounds', detail: 'Refining complexity explanation', points: 12 },
      { label: 'Mock-tested regularly', detail: 'Strong technical & STAR delivery', points: 15 },
    ],
  },
];

function getSummaryMessage(score) {
  if (score >= 80) {
    return 'Strong technical momentum. Focus on company-specific system rounds and timed Voice Mock Interviews to polish delivery.';
  }
  if (score >= 58) {
    return 'Solid base established. Targeting Trees/DP patterns and completing an AI Resume + Voice Interview audit will lift your offer odds fast.';
  }
  return 'Great starting point. Build daily consistency with the 150-problem curated sheet and benchmark your resume against target roles.';
}

export function ReadinessQuiz() {
  const prefersReducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [direction, setDirection] = useState(1);
  const [animatedScore, setAnimatedScore] = useState(0);

  const isCompleted = step >= QUIZ_QUESTIONS.length;
  const currentQuestion = QUIZ_QUESTIONS[step];

  const totalScore = Object.values(answers).reduce((sum, opt) => sum + opt.points, 0);

  useEffect(() => {
    if (!isCompleted) return undefined;

    if (prefersReducedMotion) {
      setAnimatedScore(totalScore);
      return undefined;
    }

    setAnimatedScore(0);
    const controls = animate(0, totalScore, {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (val) => setAnimatedScore(Math.round(val)),
    });
    return () => controls.stop();
  }, [isCompleted, totalScore, prefersReducedMotion]);

  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
    setDirection(1);
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (step <= 0) return;
    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  const handleReset = () => {
    setDirection(-1);
    setAnswers({});
    setStep(0);
  };

  const progressPct = isCompleted
    ? 100
    : Math.round(((step + 1) / QUIZ_QUESTIONS.length) * 100);

  const slideVariants = {
    enter: (dir) =>
      prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: dir > 0 ? 28 : -28 },
    center: { opacity: 1, x: 0 },
    exit: (dir) =>
      prefersReducedMotion ? { opacity: 0, x: 0 } : { opacity: 0, x: dir > 0 ? -28 : 28 },
  };

  return (
    <section className="border-b border-border bg-surface-main">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="text-center max-w-2xl mx-auto mb-8"
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-subtle border border-accent-border text-[11px] font-semibold text-accent mb-3">
            <Sparkles className="w-3 h-3" />
            Interactive Self-Check
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Check your readiness in 30 seconds
          </h2>
          <p className="text-sm text-ink-secondary mt-2">
            Answer 6 quick questions to benchmark your current placement preparation level.
          </p>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.06, ease: 'easeOut' }}
          className="rounded-xl border border-border bg-surface-secondary/70 p-5 sm:p-8 shadow-sm"
        >
          {/* Progress Header */}
          <div className="flex items-center justify-between gap-4 mb-5">
            <span className="text-xs font-mono font-semibold text-accent">
              {isCompleted
                ? 'ASSESSMENT COMPLETE'
                : `QUESTION ${step + 1} OF ${QUIZ_QUESTIONS.length}`}
            </span>
            <span className="text-xs font-mono text-ink-muted">{progressPct}%</span>
          </div>
          <div className="w-full h-1.5 bg-surface-tertiary rounded-full overflow-hidden mb-6">
            <motion.div
              className="h-full bg-accent rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
            />
          </div>

          <div className="overflow-hidden min-h-[230px] flex flex-col justify-center">
            <AnimatePresence mode="wait" custom={direction}>
              {!isCompleted && currentQuestion ? (
                <motion.div
                  key={currentQuestion.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="space-y-4"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-ink">
                    {currentQuestion.prompt}
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-3">
                    {currentQuestion.options.map((opt) => {
                      const isSelected = answers[currentQuestion.id]?.label === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleSelectOption(currentQuestion.id, opt)}
                          className={`group text-left p-4 rounded-lg border transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ${
                            isSelected
                              ? 'border-accent bg-accent-subtle text-ink shadow-sm'
                              : 'border-border bg-surface hover:border-border-strong hover:bg-surface-hover'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                              {opt.label}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-ink-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 text-accent transition-all" />
                          </div>
                          <p className="text-xs text-ink-muted mt-1">{opt.detail}</p>
                        </button>
                      );
                    })}
                  </div>

                  {step > 0 && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors rounded px-1.5 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Previous question
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="quiz-result"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="flex flex-col md:flex-row items-center justify-between gap-6 py-2"
                >
                  <div className="flex items-center gap-5">
                    <div className="relative w-24 h-24 shrink-0">
                      <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90" aria-hidden="true">
                        <circle
                          cx="44"
                          cy="44"
                          r="36"
                          fill="none"
                          stroke="var(--border)"
                          strokeWidth="7"
                        />
                        <motion.circle
                          cx="44"
                          cy="44"
                          r="36"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 36}
                          initial={{ strokeDashoffset: 2 * Math.PI * 36 }}
                          animate={{
                            strokeDashoffset: 2 * Math.PI * 36 * (1 - totalScore / 100),
                          }}
                          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-xl font-bold font-mono text-ink tabular-nums">
                        {animatedScore}%
                      </span>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-success-ink">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Estimated Benchmark Score
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-ink tabular-nums">
                        You&apos;re {animatedScore}% placement-ready
                      </h3>
                      <p className="text-xs sm:text-sm text-ink-secondary max-w-md leading-relaxed">
                        {getSummaryMessage(totalScore)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0 w-full md:w-auto justify-start md:justify-end">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink border border-border bg-surface hover:bg-surface-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retake
                    </button>
                    <Link
                      to={`/register?readiness=${totalScore}`}
                      className="group"
                    >
                      <Button
                        variant="brand"
                        size="lg"
                        className="rounded-lg hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-6px_rgba(37,99,235,0.42)] dark:hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.6)] transition-all"
                      >
                        <span>Get your full plan</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
