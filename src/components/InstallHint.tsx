import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
}

export function InstallHint() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    const ua = navigator.userAgent;
    const apple = /iphone|ipad|ipod/i.test(ua);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    setIos(apple);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  if (hidden || isStandalone()) return null;
  if (!prompt && !ios) return null;

  return (
    <div className="install-hint">
      {prompt ? (
        <button
          type="button"
          className="btn btn-small"
          onClick={() => {
            void prompt.prompt().then(() => setPrompt(null));
          }}
        >
          Install Burrow
        </button>
      ) : (
        <p>On iPhone or iPad, share this page and choose Add to Home Screen.</p>
      )}
      <button type="button" className="text-link" onClick={() => setHidden(true)}>
        Not now
      </button>
    </div>
  );
}
