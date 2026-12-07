import { useEffect } from 'react';
import { useStore } from '../context/Store';
import { phaseCopy, startLabel } from '../model/copy';
import { formatClock, formatSpan, plural } from '../model/format';
import { summarize } from '../model/stats';
import { SoundMixer } from './SoundMixer';

export function TimerPanel({ onOpenErrands }: { onOpenErrands: () => void }) {
  const { state, remainingMs, start, pause, resetTimer, readyForFocus, selectTask } = useStore();
  const { timer, settings, tasks, sessions, selectedTaskId } = state;
  const copy = phaseCopy(timer.phase, timer.focusCompletedInCycle, settings.sessionsBeforeLongBreak);
  const openTasks = tasks.filter((task) => !task.completed);
  const selected = openTasks.find((task) => task.id === selectedTaskId) ?? null;
  const ledger = summarize(sessions, tasks, Date.now());
  const total = settings.sessionsBeforeLongBreak;
  const doneDots = timer.phase === 'longBreak' ? total : timer.focusCompletedInCycle;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      if (document.querySelector('[role="dialog"]')) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, button, select, a')) return;
      event.preventDefault();
      if (state.timer.status === 'running') pause();
      else start();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pause, start, state.timer.status]);

  const fraction = timer.plannedMs === 0 ? 0 : Math.min(1, Math.max(0, remainingMs / timer.plannedMs));
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - fraction);
  const ringColor = timer.phase === 'focus' ? 'var(--green-deep)' : timer.phase === 'shortBreak' ? 'var(--gold-deep)' : 'var(--terracotta)';

  return (
    <section className="panel timer-panel" id="timer" aria-labelledby="phase-title">
      <div className="phase-head">
        <p className="kicker">{copy.kicker}</p>
        <h2 id="phase-title">{copy.title}</h2>
        <p className="hint">{copy.hint}</p>
      </div>

      <div className="dial">
        <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
          <circle className="ring-track" cx="100" cy="100" r={radius} />
          <g transform="rotate(-90 100 100)">
            <circle
              className="ring-value"
              cx="100"
              cy="100"
              r={radius}
              stroke={ringColor}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </g>
        </svg>
        <p className="clock" role="timer" aria-label={`${copy.title}, ${formatClock(remainingMs)} left`}>
          {formatClock(remainingMs)}
        </p>
      </div>

      <p className="for-line">{selected ? `For ${selected.title}` : 'No errand tagged'}</p>

      <ol className="dots" aria-label={timer.phase === 'longBreak' ? 'A full round of sittings' : `Sitting progress, ${doneDots} of ${total} finished`}>
        {Array.from({ length: total }, (_, index) => (
          <li key={index} className={index < doneDots ? 'is-done' : undefined} />
        ))}
      </ol>
      <p className="round-label">
        {timer.phase === 'longBreak'
          ? 'A full round'
          : timer.phase === 'focus'
            ? `Sitting ${timer.focusCompletedInCycle + 1} of ${total}`
            : `${timer.focusCompletedInCycle} of ${total} done`}
      </p>

      <div className="controls">
        {timer.status === 'running' ? (
          <button type="button" className="btn btn-primary" onClick={pause}>
            Pause
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={start}>
            {timer.status === 'paused' ? 'Continue' : startLabel(timer.phase, timer.focusCompletedInCycle)}
          </button>
        )}
        {timer.phase === 'focus' && timer.status !== 'idle' && (
          <button type="button" className="btn" onClick={resetTimer}>
            Set it down
          </button>
        )}
        {timer.phase !== 'focus' && (
          <button type="button" className="btn" onClick={readyForFocus}>
            I'm ready
          </button>
        )}
      </div>

      <div className="tag-row">
        <div className="chips" role="group" aria-label="Tag this sitting">
          <button type="button" className="chip" aria-pressed={selectedTaskId === null} onClick={() => selectTask(null)}>
            Untended
          </button>
          {openTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              className="chip"
              aria-pressed={selectedTaskId === task.id}
              onClick={() => selectTask(task.id)}
            >
              {task.title}
            </button>
          ))}
        </div>
        <button type="button" className="text-link" onClick={onOpenErrands}>
          {openTasks.length === 0 ? 'Name an errand' : 'Edit the slate'}
        </button>
      </div>

      <SoundMixer />

      <p className="today-line">
        {ledger.todayMs === 0 ? 'Nothing written down today' : `Today ${formatSpan(ledger.todayMs)}`}
        {' · '}
        {ledger.currentStreak === 0 ? 'no streak yet' : `${plural(ledger.currentStreak, 'day')} streak`}
      </p>
    </section>
  );
}

export function MiniTimer({ onOpen }: { onOpen: () => void }) {
  const { state, remainingMs, start, pause } = useStore();
  const copy = phaseCopy(state.timer.phase, state.timer.focusCompletedInCycle, state.settings.sessionsBeforeLongBreak);
  return (
    <div className="mini-timer">
      <button type="button" className="mini-jump" onClick={onOpen}>
        <span>{copy.title}</span>
        <strong>{formatClock(remainingMs)}</strong>
      </button>
      {state.timer.status === 'running' ? (
        <button type="button" className="btn btn-small" onClick={pause}>
          Pause
        </button>
      ) : (
        <button type="button" className="btn btn-small btn-primary" onClick={start}>
          {state.timer.status === 'paused' ? 'Continue' : 'Begin'}
        </button>
      )}
    </div>
  );
}
