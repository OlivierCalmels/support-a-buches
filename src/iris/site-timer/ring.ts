// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
const BEEPS_S = [0, 0.5, 1];

/** Three beeps and three vibrations. Silent where the browser refuses. */
export function ring(): void {
  try {
    navigator.vibrate?.([300, 150, 300, 150, 300]);
  } catch {
    // No vibration on this device.
  }
  try {
    const audio = new AudioContext();
    for (const beep of BEEPS_S) {
      const start = audio.currentTime + beep;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, start);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.3);
    }
  } catch {
    // Sound refused or unsupported.
  }
}
