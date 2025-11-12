import type { SoundProfile } from '../types';

export const BUILTIN_SOUND_PRESETS: Record<
  string,
  { type: OscillatorType; frequency: number; duration: number }
> = {
  chime: { type: 'sine', frequency: 880, duration: 1.6 },
  bell: { type: 'triangle', frequency: 523.25, duration: 2.2 },
  exercise: { type: 'square', frequency: 392, duration: 1.8 },
  gong: { type: 'sine', frequency: 196, duration: 3 },
  woodblock: { type: 'square', frequency: 660, duration: 0.8 },
  digital: { type: 'sawtooth', frequency: 1046.5, duration: 0.7 },
  pulse: { type: 'triangle', frequency: 512, duration: 1.4 },
};

export const playBuiltinOscillator = (ctx: AudioContext, soundId: string, volume: number) => {
  const preset = BUILTIN_SOUND_PRESETS[soundId];
  if (!preset) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = preset.type;
  oscillator.frequency.value = preset.frequency;
  gain.gain.value = volume;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + preset.duration);
};

export const decodeCustomAudio = async (ctx: AudioContext, sound: SoundProfile) => {
  if (!sound.dataUrl) return undefined;
  const response = await fetch(sound.dataUrl);
  const arrayBuffer = await response.arrayBuffer();
  return ctx.decodeAudioData(arrayBuffer);
};
