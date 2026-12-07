import { useStore } from '../context/Store';
import { formatSpan, plural } from '../model/format';
import { summarize } from '../model/stats';

export function StatsPanel() {
  const { state } = useStore();
  const summary = summarize(state.sessions, state.tasks, Date.now());
  const max = Math.max(...summary.days.map((day) => day.ms), 1);
  const empty = state.sessions.length === 0;

  return (
    <section className="panel" aria-labelledby="ledger-heading">
      <p className="kicker">The ledger</p>
      <h2 id="ledger-heading">Sittings kept</h2>
      <p className="lede">Only a focus sitting that rings the chime is written down. Pauses and rests are not.</p>

      {empty ? (
        <p className="empty">No sittings in the ledger yet. Finish a focus, and it will land here and on the hill.</p>
      ) : (
        <>
          <div className="stat-grid">
            <article className="stat">
              <p>Today</p>
              <strong>{formatSpan(summary.todayMs)}</strong>
              <span>{plural(summary.todayCount, 'sitting')}</span>
            </article>
            <article className="stat">
              <p>This week</p>
              <strong>{formatSpan(summary.weekMs)}</strong>
              <span>{plural(summary.weekCount, 'sitting')}</span>
            </article>
            <article className="stat">
              <p>Streak</p>
              <strong>{summary.currentStreak}</strong>
              <span>{summary.currentStreak === 1 ? 'day' : 'days'}</span>
            </article>
            <article className="stat">
              <p>Best streak</p>
              <strong>{summary.bestStreak}</strong>
              <span>{summary.bestStreak === 1 ? 'day' : 'days'}</span>
            </article>
          </div>

          <h3>The last seven days</h3>
          <div className="chart" role="img" aria-label={summary.days.map((day) => `${day.label} ${formatSpan(day.ms)}`).join(', ')}>
            {summary.days.map((day) => (
              <div key={day.label + String(day.isToday)} className={day.isToday ? 'chart-col is-today' : 'chart-col'}>
                <div className="chart-bar-wrap">
                  <div
                    className={day.ms === 0 ? 'chart-bar is-empty' : 'chart-bar'}
                    style={{ height: day.ms === 0 ? '0px' : `${Math.max(8, (day.ms / max) * 100)}%` }}
                  />
                </div>
                <span>{day.label}</span>
                <small>{day.ms === 0 ? '—' : formatSpan(day.ms)}</small>
              </div>
            ))}
          </div>

          <h3>By errand</h3>
          <ul className="task-stats">
            {summary.tasks.map((task) => (
              <li key={task.key}>
                <span>{task.title}</span>
                <strong>
                  {plural(task.count, 'sitting')} · {formatSpan(task.ms)}
                </strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
