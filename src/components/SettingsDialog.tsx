import { useEffect, useRef } from 'react';
import { useStore } from '../context/Store';
import { LIMITS } from '../model/duration';

interface SettingsDialogProps {
  onClose: () => void;
}

export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const { state, updateSettings, notificationPermission, requestNotifications } = useStore();
  const { settings, timer } = state;
  const closeRef = useRef<HTMLButtonElement>(null);
  const running = timer.status !== 'idle';

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <p className="kicker">The cupboard</p>
            <h2 id="settings-title">How long to sit</h2>
          </div>
          <button ref={closeRef} type="button" className="btn btn-small" onClick={onClose}>
            Close
          </button>
        </div>
        {running && <p className="note">This sitting keeps its current length. Changes apply to the next one.</p>}

        <Stepper
          label="Focus"
          hint="A good long sit"
          value={settings.focusMinutes}
          min={LIMITS.focusMinutes[0]}
          max={LIMITS.focusMinutes[1]}
          suffix="min"
          onChange={(focusMinutes) => updateSettings({ focusMinutes })}
        />
        <Stepper
          label="Short rest"
          hint="Second breakfast, elevenses, a spot of tea"
          value={settings.shortBreakMinutes}
          min={LIMITS.shortBreakMinutes[0]}
          max={LIMITS.shortBreakMinutes[1]}
          suffix="min"
          onChange={(shortBreakMinutes) => updateSettings({ shortBreakMinutes })}
        />
        <Stepper
          label="Long rest"
          hint="After a full round"
          value={settings.longBreakMinutes}
          min={LIMITS.longBreakMinutes[0]}
          max={LIMITS.longBreakMinutes[1]}
          suffix="min"
          onChange={(longBreakMinutes) => updateSettings({ longBreakMinutes })}
        />
        <Stepper
          label="Sittings in a round"
          hint="Then a long lie-down"
          value={settings.sessionsBeforeLongBreak}
          min={LIMITS.sessionsBeforeLongBreak[0]}
          max={LIMITS.sessionsBeforeLongBreak[1]}
          suffix=""
          onChange={(sessionsBeforeLongBreak) => updateSettings({ sessionsBeforeLongBreak })}
        />

        <label className="switch-row">
          <span>
            <strong>A short turn about the garden</strong>
            <small>Sittings last a few seconds, so you can hear the chime and watch the hill. Turn this off for real minutes.</small>
          </span>
          <input
            type="checkbox"
            checked={settings.previewShort}
            onChange={(event) => updateSettings({ previewShort: event.target.checked })}
          />
        </label>

        <label className="switch-row">
          <span>
            <strong>Gentle chime</strong>
            <small>A small bell when a sitting or a rest ends.</small>
          </span>
          <input
            type="checkbox"
            checked={settings.chimeEnabled}
            onChange={(event) => updateSettings({ chimeEnabled: event.target.checked })}
          />
        </label>

        <div className="notify-row">
          <div>
            <strong>A nudge when time's up</strong>
            <p>
              {notificationPermission === 'granted' && 'Allowed. Burrow will tap the window, even if you have wandered off.'}
              {notificationPermission === 'denied' && 'Blocked in the browser. The chime and a note on the page will still speak up.'}
              {notificationPermission === 'default' && 'Ask the browser for permission. The note on the page shows either way.'}
              {notificationPermission === 'unsupported' && 'This browser has no notifications. The chime and a note on the page will do.'}
            </p>
          </div>
          {notificationPermission === 'default' && (
            <button type="button" className="btn" onClick={() => void requestNotifications()}>
              Allow nudges
            </button>
          )}
        </div>

        <p className="fine-print">
          Every sitting stays in this browser. There is no account and nothing is sent away. Fire, rain, and the Green Dragon are
          synthesized here when you press play.
        </p>
      </div>
    </div>
  );
}

function Stepper({
  label,
  hint,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  const set = (next: number) => {
    if (!Number.isFinite(next)) return;
    onChange(Math.min(max, Math.max(min, Math.round(next))));
  };
  return (
    <div className="stepper">
      <span>
        <strong>{label}</strong>
        <small>{hint}</small>
      </span>
      <div className="stepper-controls">
        <button type="button" onClick={() => set(value - 1)} disabled={value <= min} aria-label={`Decrease ${label}`}>
          −
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          aria-label={label}
          onChange={(event) => set(Number(event.target.value))}
        />
        {suffix && <em>{suffix}</em>}
        <button type="button" onClick={() => set(value + 1)} disabled={value >= max} aria-label={`Increase ${label}`}>
          +
        </button>
      </div>
    </div>
  );
}
