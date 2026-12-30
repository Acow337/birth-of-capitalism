/* 声音全部现场合成：拨弦、低音、铺底、海浪、蒸汽，和一声银币响。没有任何音频文件。
   旁白用浏览器自带的中文语音，念完一句再放下一句。 */
(function () {
  'use strict';
  const CAP = window.CAP;
  const { clamp, rng } = CAP.u;
  const SC = { dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10], maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], lyd: [0, 2, 4, 6, 7, 9, 11], pen: [0, 3, 5, 7, 10], pmj: [0, 2, 4, 7, 9] };
  /* 每一幕的调子：主音(MIDI)、音阶、速度、疏密、环境声 */
  const MOOD = {
    manor: [50, 'dor', 66, 0.5, 'wind'], plague: [50, 'phr', 46, 0.26, 'bell'], ledger: [55, 'mix', 86, 0.6, ''], ocean: [45, 'dor', 70, 0.45, 'sea'], company: [55, 'maj', 88, 0.6, 'sea'], enclosure: [52, 'min', 58, 0.4, 'wind'], steam: [48, 'min', 104, 0.5, 'steam'], confluence: [53, 'lyd', 72, 0.45, 'sea'],
    capital: [45, 'pen', 92, 0.6, 'tick'], pins: [60, 'pmj', 116, 0.75, 'tick'], price: [53, 'maj', 100, 0.6, ''], profit: [50, 'dor', 88, 0.5, ''],
    competition: [45, 'min', 118, 0.62, 'tick'], credit: [58, 'lyd', 92, 0.55, ''], crisis: [42, 'phr', 84, 0.34, 'pulse'], concentration: [48, 'pen', 80, 0.5, 'tick'], externality: [52, 'phr', 54, 0.3, 'wind'], state: [50, 'maj', 84, 0.55, 'pulse'], reckoning: [50, 'dor', 60, 0.45, '']
  };
  const THEME = [0, 4, 2, 5, 7]; /* 银币的动机，每一幕开头都会响一遍，换成那一幕的音阶 */
  let ac = null, out, wet, noise, timer = 0, next = 0, step = 0, mood = null, R = null, line = [], amb = null, voices = [];

  function boot() {
    if (ac) { ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain(); out.gain.value = 0;
    const cmp = ac.createDynamicsCompressor(); out.connect(cmp); cmp.connect(ac.destination);
    const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = 0.32; wet.connect(cv); cv.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const n = noise.getChannelData(0); let b = 0; for (let i = 0; i < n.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); n[i] = b * 5; }
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const note = (d) => { const s = SC[mood[1]], o = Math.floor(d / s.length); return mood[0] + 12 * o + s[((d % s.length) + s.length) % s.length]; };
  function env(t, a, peak, d) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(out); g.connect(wet); return g; }
  function osc(type, f, t, d, g, det = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(g); o.start(t); o.stop(t + d); return o; }
  function pluck(m, t, v = 0.16, d = 1.3) { const g = env(t, 0.004, v, d), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(hz(m) * 7, t); f.frequency.exponentialRampToValueAtTime(hz(m) * 1.6, t + 0.4); f.connect(g); osc('triangle', hz(m), t, d + 0.1, f); osc('sawtooth', hz(m), t, d + 0.1, f, 4).frequency.value = hz(m); }
  function pad(ms, t, d) { const g = ac.createGain(), f = ac.createBiquadFilter(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.028, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d * 1.15); f.type = 'lowpass'; f.frequency.value = 700; f.connect(g); g.connect(out); g.connect(wet); for (const m of ms) for (const q of [-6, 6]) osc('sawtooth', hz(m), t, d * 1.2, f, q); }
  function coin(t, v = 0.1) { for (const [f, k, d] of [[2093, 1, 1.5], [3322, 0.7, 1.1], [5274, 0.4, 0.8], [7040, 0.25, 0.5]]) osc('sine', f, t, d + 0.1, env(t, 0.002, v * k, d)); }
  function puff(t, f, q, v, d) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = env(t, 0.01, v, d); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); s.start(t, Math.random() * 2); s.stop(t + d + 0.1); }
  /* 海浪和风：一段循环的噪声，慢慢起伏 */
  function bed(kind) {
    if (amb) { const a = amb; amb = null; a.g.gain.setTargetAtTime(0, ac.currentTime, 0.5); setTimeout(() => { a.s.stop(); a.l.stop(); }, 2600); }
    if (kind !== 'sea' && kind !== 'wind') return;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = kind === 'sea' ? 620 : 380; g.gain.value = 0.0001; g.gain.setTargetAtTime(kind === 'sea' ? 0.11 : 0.07, ac.currentTime, 1); l.frequency.value = kind === 'sea' ? 0.13 : 0.07; lg.gain.value = kind === 'sea' ? 0.06 : 0.035; l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); s.start(); l.start(); amb = { s, l, g };
  }
  /* 一次排好接下来零点几秒的音 */
  function pump() {
    if (!mood || !ac) return;
    const beat = 60 / mood[2] / 2;
    while (next < ac.currentTime + 0.35) {
      const t = next, b = step % 16, bar = Math.floor(step / 16);
      if (step < THEME.length * 2 && step % 2 === 0) pluck(note(THEME[step / 2]) + 12, t, 0.17, 1.8);
      else if (step >= 16) {
        if (b === 0 && bar % 2 === 1) line = Array.from({ length: 16 }, (_, i) => (R() < mood[3] * (i % 4 === 0 ? 1.4 : i % 2 === 0 ? 1 : 0.5) ? Math.floor(R() * 5) + (i % 4 === 0 ? 0 : 2) : null));
        const d = line[b]; if (d !== null && d !== undefined) pluck(note(d) + 12, t, 0.1 + (b % 4 === 0 ? 0.05 : 0), 1.1);
      }
      const ch = [0, 3, 5, 4][Math.floor(bar / 2) % 4]; if (b === 0 && bar % 2 === 0) pad([note(ch), note(ch + 2), note(ch + 4)], t, beat * 32); if (b === 0 || (b === 8 && mood[2] > 70)) pluck(note(ch) - 12, t, 0.15, 1.6);
      const k = mood[4]; if (k === 'steam') { if (b % 4 === 0) puff(t, 900, 0.8, 0.16, 0.24); if (b % 4 === 2) puff(t, 2600, 1, 0.07, 0.14); } if (k === 'tick' && b % 2 === 0) puff(t, b % 4 ? 5200 : 3400, 6, 0.05, 0.05); if (k === 'pulse' && b % 8 === 0) pluck(mood[0] - 12, t, 0.2, 0.5); if (k === 'bell' && b === 0 && bar % 2 === 0) for (const [q, v] of [[1, 0.12], [2.4, 0.06], [3.8, 0.03]]) osc('sine', hz(mood[0] - 5) * q, t, 5, env(t, 0.01, v, 4.6));
      next += beat; step++;
    }
  }
  function toast(msg) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); } el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3600); }

  /* —— 旁白 —— */
  const synth = window.speechSynthesis;
  const load = () => { voices = synth ? synth.getVoices().filter((v) => /^(zh|cmn)/i.test(v.lang)) : []; };
  if (synth) { load(); synth.addEventListener && synth.addEventListener('voiceschanged', load); }
  /* 挑嗓音：先要普通话，再要自然的。macOS 上 Eddy、Flo 那一组机械感太重，排在最后。系统语言不同，名字可能是拼音也可能是汉字 */
  const NICE = [/natural|premium|enhanced|高音质|优化/i, /xiaoxiao|晓晓|yunxi|云希/i, /ting-?ting|婷婷/i, /yu-?shu|语舒|li-?li|丽丽|li-?mu/i, /普通话|huihui|慧慧/i], ROBOT = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
  const score = (v) => { const i = NICE.findIndex((r) => r.test(v.name)); return (/CN|Hans/i.test(v.lang) ? 100 : /HK|yue/i.test(v.lang) ? 0 : 50) - (ROBOT.test(v.name) ? 80 : 0) + (i < 0 ? 0 : 30 - i * 4); };
  const pick = () => voices.slice().sort((a, b) => score(b) - score(a))[0];
  let token = 0, live = null; /* live 留住引用，不然有的浏览器会提前回收，收不到“念完了” */
  function speak(str) {
    const v = pick(); if (!v) return; const my = ++token; synth.cancel(); const u = new SpeechSynthesisUtterance(str); live = u; u.voice = v; u.lang = v.lang; u.rate = clamp(CAP.player.state.rate, 0.75, 1.8); API.speaking = true; const done = () => { if (my === token) API.speaking = false; }; u.onend = done; u.onerror = done; synth.speak(u);
    /* 有的浏览器不报结束，按字数估个上限 */
    setTimeout(done, (str.length * 0.36 + 5) * 1000 / u.rate);
  }

  const API = {
    voice: false, sound: false, speaking: false,
    setVoice(b) { if (b) { load(); if (!pick()) { toast('这台设备没有装中文语音，旁白开不了'); return; } } API.voice = b; CAP.player.syncButtons(); const f = CAP.player.state.active; if (!b) { token++; API.speaking = false; if (synth) synth.cancel(); } else if (f && f.playing) speak(f.def.beats[Math.max(0, f.shown)].text); },
    setSound(b) { if (b) { try { boot(); } catch (e) { toast('这个浏览器不支持合成声音'); return; } } API.sound = b; CAP.player.syncButtons(); const f = CAP.player.state.active; if (!b) quiet(); else if (f && f.playing) API.scene(f.def); else coin(ac.currentTime + 0.05); },
    /* 换幕：重新起调 */
    scene(def) { if (!API.sound || !ac) return; const m = MOOD[def.id]; ac.resume(); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.9, ac.currentTime, 0.25); if (mood !== m || !timer) { mood = m; R = rng(def.id.length * 97 + m[0]); step = 0; line = []; next = ac.currentTime + 0.08; bed(m[4]); } clearInterval(timer); timer = setInterval(pump, 90); },
    beat(film, i) { if (API.sound && ac && i > 0) coin(ac.currentTime + 0.02, 0.045); if (API.voice) speak(film.def.beats[i].text); },
    hush() { token++; API.speaking = false; if (synth) synth.cancel(); quiet(); }
  };
  function quiet() { clearInterval(timer); timer = 0; if (ac) out.gain.setTargetAtTime(0, ac.currentTime, 0.12); }
  CAP.audio = API;
  CAP.toast = toast;
})();
