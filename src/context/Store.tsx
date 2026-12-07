import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getAmbience, showNotification, toGains } from '../audio/ambience';
import { completionCopy } from '../model/copy';
import { DEFAULT_AMBIENCE } from '../model/duration';
import { describeCompletion, reduce, type Action } from '../model/reducer';
import { EYE_AFTER_SITTINGS, EYE_NOTICE, eyeHasNoticed, milestoneUnlockedAt } from '../model/scene';
import { loadState, saveState } from '../model/storage';
import type { AmbienceSettings, AppState, Settings, SoundChannel, SoundName } from '../types';

export interface Toast {
  title: string;
  body: string;
}

export type NotificationState = NotificationPermission | 'unsupported';

interface StoreValue {
  state: AppState;
  remainingMs: number;
  toast: Toast | null;
  dismissToast: () => void;
  notificationPermission: NotificationState;
  soundsAwake: boolean;
  wakeSounds: () => void;
  start: () => void;
  pause: () => void;
  resetTimer: () => void;
  readyForFocus: () => void;
  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  selectTask: (id: string | null) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setSound: (name: SoundName, patch: Partial<SoundChannel>) => void;
  requestNotifications: () => Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);

function readPermission(): NotificationState {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduce, undefined, loadState);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState<Toast | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationState>(readPermission);
  const [soundsAwake, setSoundsAwake] = useState(false);
  const stateRef = useRef(state);
  const finishing = useRef(false);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (state.timer.status !== 'running') finishing.current = false;
  }, [state.timer.status, state.timer.phase, state.sessions.length]);

  const finish = useCallback(() => {
    const before = stateRef.current;
    if (before.timer.status !== 'running' || finishing.current) return;
    if (before.timer.endsAt !== null && before.timer.endsAt - Date.now() > 250) return;
    finishing.current = true;
    const action: Action = { type: 'COMPLETE', id: crypto.randomUUID(), now: Date.now() };
    const after = reduce(before, action);
    dispatch(action);
    const info = describeCompletion(before, after);
    if (!info) return;
    const copy = completionCopy(info.ended, info.next, info.cycleAfterFocus);
    const milestone = info.ended === 'focus' ? milestoneUnlockedAt(info.sessionCount) : null;
    const eyeJustNoticed =
      info.ended === 'focus' && info.sessionCount === EYE_AFTER_SITTINGS && eyeHasNoticed(info.sessionCount);
    const body = [copy.body, milestone?.blurb, eyeJustNoticed ? EYE_NOTICE : null].filter(Boolean).join(' ');
    setToast({ title: copy.title, body });
    if (before.settings.chimeEnabled) {
      try {
        getAmbience().playChime(copy.chime);
      } catch {
        // The note on the page still marks the end.
      }
    }
    showNotification(copy.title, body);
  }, []);

  useEffect(() => {
    const timer = stateRef.current.timer;
    if (timer.status === 'running' && timer.endsAt !== null && timer.endsAt <= Date.now()) finish();
  }, [finish]);

  useEffect(() => {
    if (state.timer.status !== 'running' || state.timer.endsAt === null) return;
    const tick = () => {
      const current = stateRef.current.timer;
      if (current.status !== 'running' || current.endsAt === null) return;
      setNow(Date.now());
      if (current.endsAt - Date.now() <= 0) finish();
    };
    tick();
    const interval = window.setInterval(tick, 200);
    const timeout = window.setTimeout(tick, Math.max(0, state.timer.endsAt - Date.now() + 40));
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [state.timer.status, state.timer.endsAt, finish]);

  const applyMix = useCallback(async (ambience: AmbienceSettings) => {
    const engine = getAmbience();
    await engine.warmup();
    engine.setMix(toGains(ambience));
    setSoundsAwake(true);
  }, []);

  useEffect(() => {
    const onPointer = () => {
      const ambience = stateRef.current.settings.ambience;
      const anyOn = ambience.fire.on || ambience.rain.on || ambience.tavern.on;
      if (anyOn) void applyMix(ambience);
      else void getAmbience().warmup().catch(() => undefined);
    };
    window.addEventListener('pointerdown', onPointer, { once: true });
    return () => window.removeEventListener('pointerdown', onPointer);
  }, [applyMix]);

  const start = useCallback(() => {
    dispatch({ type: 'START', now: Date.now() });
    void getAmbience().warmup().catch(() => undefined);
  }, []);

  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE', now: Date.now() });
  }, []);

  const resetTimer = useCallback(() => {
    dispatch({ type: 'RESET_TIMER' });
  }, []);

  const readyForFocus = useCallback(() => {
    dispatch({ type: 'READY', now: Date.now() });
    void getAmbience().warmup().catch(() => undefined);
  }, []);

  const addTask = useCallback((title: string) => {
    dispatch({ type: 'ADD_TASK', id: crypto.randomUUID(), title, now: Date.now() });
  }, []);

  const toggleTask = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_TASK', id, now: Date.now() });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TASK', id });
  }, []);

  const selectTask = useCallback((id: string | null) => {
    dispatch({ type: 'SELECT_TASK', id });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    dispatch({ type: 'PATCH_SETTINGS', patch });
  }, []);

  const setSound = useCallback(
    (name: SoundName, patch: Partial<SoundChannel>) => {
      const current = stateRef.current.settings.ambience[name];
      let next: SoundChannel = { ...current, ...patch };
      if (patch.on === true && next.volume <= 0.01) next = { ...next, volume: DEFAULT_AMBIENCE[name].volume };
      if (patch.volume !== undefined) next = { ...next, volume: patch.volume, on: patch.volume > 0.01 };
      const ambience = { ...stateRef.current.settings.ambience, [name]: next };
      dispatch({ type: 'PATCH_SETTINGS', patch: { ambience } });
      void applyMix(ambience);
    },
    [applyMix],
  );

  const wakeSounds = useCallback(() => {
    void applyMix(stateRef.current.settings.ambience);
  }, [applyMix]);

  const requestNotifications = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      setNotificationPermission('unsupported');
      return;
    }
    try {
      setNotificationPermission(await Notification.requestPermission());
    } catch {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const remainingMs =
    state.timer.status === 'running' && state.timer.endsAt !== null
      ? Math.max(0, state.timer.endsAt - now)
      : state.timer.remainingMs;

  const value = useMemo<StoreValue>(
    () => ({
      state,
      remainingMs,
      toast,
      dismissToast: () => setToast(null),
      notificationPermission,
      soundsAwake,
      wakeSounds,
      start,
      pause,
      resetTimer,
      readyForFocus,
      addTask,
      toggleTask,
      deleteTask,
      selectTask,
      updateSettings,
      setSound,
      requestNotifications,
    }),
    [
      state,
      remainingMs,
      toast,
      notificationPermission,
      soundsAwake,
      wakeSounds,
      start,
      pause,
      resetTimer,
      readyForFocus,
      addTask,
      toggleTask,
      deleteTask,
      selectTask,
      updateSettings,
      setSound,
      requestNotifications,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used within StoreProvider');
  return value;
}
