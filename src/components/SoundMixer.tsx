import type { ComponentType } from 'react';
import { FireIcon, MugIcon, RainIcon } from './Icons';
import { useStore } from '../context/Store';
import type { SoundName } from '../types';

const CHANNELS: Array<{ name: SoundName; label: string; hint: string; Icon: ComponentType }> = [
  { name: 'fire', label: 'Hearth fire', hint: 'Crackle for the chimney', Icon: FireIcon },
  { name: 'rain', label: 'Rain on the hill', hint: 'Soft rain, a few drops', Icon: RainIcon },
  { name: 'tavern', label: 'Green Dragon', hint: 'Murmur and the odd clink', Icon: MugIcon },
];

export function SoundMixer() {
  const { state, setSound, soundsAwake, wakeSounds } = useStore();
  const ambience = state.settings.ambience;
  const anyOn = ambience.fire.on || ambience.rain.on || ambience.tavern.on;

  return (
    <section className="sound-mixer" aria-labelledby="sounds-heading">
      <div className="section-row">
        <h3 id="sounds-heading">Hill sounds</h3>
        <p>Mix them. They are made on this device, not played from a recording.</p>
      </div>
      {anyOn && !soundsAwake && (
        <button type="button" className="btn btn-quiet wake-btn" onClick={wakeSounds}>
          Tap to bring the sounds back
        </button>
      )}
      <div className="sound-grid">
        {CHANNELS.map(({ name, label, hint, Icon }) => {
          const channel = ambience[name];
          return (
            <div key={name} className={channel.on ? 'sound-card is-on' : 'sound-card'}>
              <button
                type="button"
                className="sound-toggle"
                aria-pressed={channel.on}
                onClick={() => setSound(name, { on: !channel.on })}
              >
                <Icon />
                <span>{label}</span>
              </button>
              <p className="sound-hint">{hint}</p>
              {channel.on && (
                <label className="volume">
                  <span className="sr-only">{label} volume</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(channel.volume * 100)}
                    onChange={(event) => setSound(name, { volume: Number(event.target.value) / 100 })}
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
