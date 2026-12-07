import { useEffect, useState } from 'react';
import { useStore } from './context/Store';
import { HillPanel, NextOnHill, ShireScene } from './components/ShireScene';
import { InstallHint } from './components/InstallHint';
import { DoorMark, GearIcon } from './components/Icons';
import { MiniTimer, TimerPanel } from './components/TimerPanel';
import { SettingsDialog } from './components/SettingsDialog';
import { StatsPanel } from './components/StatsPanel';
import { TabBar, type TabId } from './components/TabBar';
import { TaskList } from './components/TaskList';
import { Toast } from './components/Toast';
import { formatClock } from './model/format';

export function App() {
  const store = useStore();
  const [tab, setTab] = useState<TabId>('hearth');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const sittings = store.state.sessions.length;

  useEffect(() => {
    if (store.state.timer.status === 'running') {
      document.title = `${formatClock(store.remainingMs)} · Burrow`;
    } else {
      document.title = 'Burrow — a Shire sitting timer';
    }
  }, [store.remainingMs, store.state.timer.status]);

  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return (
    <div className="app-shell">
      <a className="skip" href="#timer">
        Skip to the timer
      </a>
      <header className="topbar">
        <div className="brand">
          <DoorMark className="brand-mark" />
          <div>
            <p className="brand-kicker">A Shire sitting timer</p>
            <h1>Burrow</h1>
          </div>
        </div>
        <TabBar tab={tab} onChange={setTab} />
        <div className="top-actions">
          {offline && <p className="offline-pill">Offline, and still at home</p>}
          <button type="button" className="icon-btn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
            <GearIcon />
          </button>
        </div>
      </header>
      <InstallHint />

      <Toast toast={store.toast} onDismiss={store.dismissToast} />

      <main>
        {tab !== 'hearth' && <MiniTimer onOpen={() => setTab('hearth')} />}
        {tab === 'hearth' && (
          <div className="hearth-layout">
            <TimerPanel onOpenErrands={() => setTab('errands')} />
            <div className="scene-column">
              <ShireScene sessions={sittings} />
              <NextOnHill sessions={sittings} />
            </div>
          </div>
        )}
        {tab === 'errands' && <TaskList />}
        {tab === 'ledger' && <StatsPanel />}
        {tab === 'hill' && <HillPanel sessions={sittings} />}
      </main>

      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
