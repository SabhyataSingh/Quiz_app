import { useEffect, useRef } from 'react';
import * as Tone from 'tone';

// Wraps the same Tone.js synth setup the original app used, as a hook so
// synths are created once and cleaned up when the component unmounts.
export function useSound(soundOn) {
  const synthsRef = useRef(null);

  useEffect(() => {
    synthsRef.current = {
      correct: new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.2 },
      }).toDestination(),
      wrong: new Tone.Synth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 },
      }).toDestination(),
      click: new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
      }).toDestination(),
    };

    return () => {
      Object.values(synthsRef.current || {}).forEach((s) => s.dispose());
      synthsRef.current = null;
    };
  }, []);

  const playSound = async (soundName) => {
    const synths = synthsRef.current;
    if (!soundOn || !synths || !synths[soundName]) return;
    try {
      if (Tone.context.state !== 'running') await Tone.start();
      if (soundName === 'correct') synths.correct.triggerAttackRelease('C5', '8n', Tone.now());
      else if (soundName === 'wrong') synths.wrong.triggerAttackRelease('C3', '8n', Tone.now());
      else if (soundName === 'click') synths.click.triggerAttackRelease('C4', '16n', Tone.now());
    } catch (e) {
      console.error('Tone.js error:', e);
    }
  };

  return playSound;
}
