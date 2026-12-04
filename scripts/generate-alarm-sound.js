/**
 * Writes assets/sounds/alarm.wav: a loud two-tone beep pattern that loops
 * cleanly. Generated (not downloaded) so there are no licensing questions.
 * Run: node scripts/generate-alarm-sound.js
 */
const fs = require('fs');
const path = require('path');

const RATE = 22050;
const pattern = [
  // [frequency Hz, seconds] — 0 Hz is silence
  [880, 0.18], [0, 0.06], [1320, 0.18], [0, 0.06],
  [880, 0.18], [0, 0.06], [1320, 0.18], [0, 0.3],
];

const samples = [];
for (const [freq, secs] of pattern) {
  const n = Math.round(RATE * secs);
  for (let i = 0; i < n; i++) {
    // 8 ms fade in/out on each tone to avoid clicks.
    const fade = Math.min(1, i / (RATE * 0.008), (n - i) / (RATE * 0.008));
    // Square-ish wave (sine + 3rd harmonic) cuts through better than a pure sine.
    const t = (2 * Math.PI * freq * i) / RATE;
    const v = freq ? (Math.sin(t) + 0.33 * Math.sin(3 * t)) * 1.04 * fade : 0; // ~full scale
    samples.push(Math.max(-1, Math.min(1, v)));
  }
}

const data = Buffer.alloc(samples.length * 2);
samples.forEach((s, i) => data.writeInt16LE(Math.round(s * 32767), i * 2));

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16); // PCM chunk size
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 2, 28); // byte rate
header.writeUInt16LE(2, 32); // block align
header.writeUInt16LE(16, 34); // bits per sample
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

const out = path.join(__dirname, '..', 'assets', 'sounds', 'alarm.wav');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat([header, data]));
console.log(`wrote ${path.relative(process.cwd(), out)} (${(samples.length / RATE).toFixed(2)} s)`);
