// جرس خفيف يُولَّد برمجياً عبر Web Audio API (بدون أي ملف صوتي خارجي)
// يُستعمل عند انتهاء المؤقت الرئيسي أو انتهاء وقت الاستراحة.

let audioCtx = null;

function getContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

// جرس هادئ بنغمتين متناغمتين تخفتان تدريجياً (لا صوت صاخب أو حاد)
export function playGentleChime() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const tones = [
    { freq: 880, peak: 0.11 },   // A5
    { freq: 1318.5, peak: 0.06 }, // E6 (تناغم خامس)
  ];

  tones.forEach((t, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = t.freq;

    const startAt = now + i * 0.09;
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(t.peak, startAt + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + 1.2);
  });
}
