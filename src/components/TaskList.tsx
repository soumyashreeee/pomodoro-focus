import { useState } from 'react';
import { useStore } from '../context/Store';
import { plural } from '../model/format';
import { statsByTask } from '../model/stats';

export function TaskList() {
  const { state, addTask, toggleTask, deleteTask, selectTask } = useStore();
  const [title, setTitle] = useState('');
  const counts = statsByTask(state.sessions, state.tasks);
  const open = state.tasks.filter((task) => !task.completed);
  const done = state.tasks.filter((task) => task.completed);

  const countFor = (id: string) => counts.find((item) => item.key === id)?.count ?? 0;

  return (
    <section className="panel" aria-labelledby="errands-heading">
      <p className="kicker">The slate</p>
      <h2 id="errands-heading">Errands</h2>
      <p className="lede">Tag a focus sitting with the thing it is for. Breaks stay uncounted.</p>

      <form
        className="errand-form"
        onSubmit={(event) => {
          event.preventDefault();
          addTask(title);
          setTitle('');
        }}
      >
        <label htmlFor="errand">What wants doing?</label>
        <div className="errand-row">
          <input
            id="errand"
            value={title}
            maxLength={80}
            placeholder="Write a letter, weed the beans…"
            onChange={(event) => setTitle(event.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={title.trim().length === 0}>
            Add to the slate
          </button>
        </div>
      </form>

      {open.length === 0 && done.length === 0 ? (
        <p className="empty">The slate is clear. Name an errand, or sit with none at all.</p>
      ) : (
        <ul className="tasks">
          {open.map((task) => {
            const selected = state.selectedTaskId === task.id;
            const count = countFor(task.id);
            return (
              <li key={task.id} className={selected ? 'task is-selected' : 'task'}>
                <button
                  type="button"
                  className="task-check"
                  aria-label={`Mark “${task.title}” done`}
                  onClick={() => toggleTask(task.id)}
                />
                <button type="button" className="task-select" aria-pressed={selected} onClick={() => selectTask(selected ? null : task.id)}>
                  <span>{task.title}</span>
                  <small>{count === 0 ? 'No sittings yet' : plural(count, 'sitting')}</small>
                </button>
                <button type="button" className="task-delete" onClick={() => deleteTask(task.id)}>
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {done.length > 0 && (
        <details className="done-list">
          <summary>{plural(done.length, 'finished errand')}</summary>
          <ul className="tasks">
            {done.map((task) => (
              <li key={task.id} className="task is-done">
                <button
                  type="button"
                  className="task-check is-checked"
                  aria-label={`Return “${task.title}” to the slate`}
                  onClick={() => toggleTask(task.id)}
                />
                <p className="task-select">
                  <span>{task.title}</span>
                  <small>{plural(countFor(task.id), 'sitting')}</small>
                </p>
                <button type="button" className="task-delete" onClick={() => deleteTask(task.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
