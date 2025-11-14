import type { SoundProfile } from '../shared/types';
import { decodeCustomAudio, playBuiltinOscillator } from '../shared/utils/audio';

let ctx: AudioContext | null = null;

const ensureContext = async () => {
  if (!ctx) {
    ctx = new AudioContext();
  }
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch (error) {
      console.error('Failed to resume audio context', error);
    }
  }
  return ctx;
};

const playCustomSound = async (sound: SoundProfile, volume: number) => {
  const audioContext = await ensureContext();
  const buffer = await decodeCustomAudio(audioContext, sound);
  if (!buffer) return;
  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  gain.gain.value = volume;
  source.buffer = buffer;
  source.connect(gain);
  gain.connect(audioContext.destination);
  source.start();
};

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'audio:play') {
    const { sound, volume } = message.payload as { sound: SoundProfile; volume: number };
    (async () => {
      if (sound.type === 'builtin') {
        const audioContext = await ensureContext();
        playBuiltinOscillator(audioContext, sound.id, volume);
      } else {
        await playCustomSound(sound, volume);
      }
      sendResponse(true);
    })();
    return true;
  }
  if (message?.type === 'haptics:buzz') {
    const { pattern } = message.payload as { pattern: number[] };
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
    sendResponse(true);
    return true;
  }
  return undefined;
});
