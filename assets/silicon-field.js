/* ==========================================================================
   techonotech — LIVING SILICON Engine
   1. 60 FPS Interactive Onyx Motherboard / PCB Canvas (45-deg copper traces,
      solder vias, traveling orange/violet signal pulses, pointer & audio reactive)
   2. Shared Web Audio Engine (AnalyserNode for live FFT + optional RAM-only Mic)
   3. Tactile Hardware SFX Synthesizer (zero external audio files)
   ========================================================================== */

(function () {
  let audioCtx = null;
  let analyser = null;
  let silentSink = null;
  let fftData = null;
  let timeData = null;
  let floatTimeData = null;
  let micStream = null;
  let micSource = null;
  let micPreamp = null;
  let micActive = false;
  let sfxEnabled = false;
  let externalOscActive = false;
  let overclock = false;

  /* Clap Impulse Test state machine */
  let clapState = 'idle'; // idle | calibrating | armed | measuring | result
  let clapPhaseStart = 0;
  let clapPeakTime = 0;
  let clapPeakDb = -60;
  let clapBaselinePeak = 0.02;
  let clapBaselineRms = 0.01;
  let clapCurve = [];
  let clapResult = null;
  let clapResultUntil = 0;

  /* Live FPS telemetry */
  let fpsFrames = 0;
  let fpsLastCheck = performance.now();
  let currentFps = 60;

  const state = {
    level: 0,      // 0..1 smoothed RMS
    peak: 0,       // 0..1 instantaneous peak (for clap bursts)
    bass: 0,       // 0..1 low frequency energy
    mid: 0,        // 0..1 mid frequency energy
    high: 0,       // 0..1 high frequency energy
    db: -60
  };

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
      analyser = audioCtx.createAnalyser();
      /* 2048 samples @ 48kHz = 42.6ms window (> 16.6ms frame) so fast claps are never missed */
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.68;
      /* -100 dB silent sink prevents Chromium/Safari from pruning the pull graph while remaining 100% inaudible */
      silentSink = audioCtx.createGain();
      silentSink.gain.value = 0.00001;
      analyser.connect(silentSink);
      silentSink.connect(audioCtx.destination);
      fftData = new Uint8Array(analyser.frequencyBinCount);
      timeData = new Uint8Array(analyser.fftSize);
      floatTimeData = new Float32Array(analyser.fftSize);
    }
    if (audioCtx.state !== 'running') {
      audioCtx.resume().catch(() => {});
    }
    return { ctx: audioCtx, analyser };
  }

  /* ---------- Tactile Hardware SFX Synthesizer (Teenage Engineering vibe) ---------- */
  function playSfx(type, pitchOverride) {
    if (!sfxEnabled) return;
    try {
      const { ctx } = ensureAudio();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'click') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1150, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.036);
      } else if (type === 'tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitchOverride || 680, now);
        gain.gain.setValueAtTime(0.022, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.022);
      } else if (type === 'app') {
        const signatures = {
          myroomsound: { f1: 420, f2: 840, wave: 'sine', dur: 0.075 },
          resonix: { f1: 165, f2: 140, wave: 'sine', dur: 0.09 },
          calmhz: { f1: 528, f2: 660, wave: 'sine', dur: 0.11 },
          pitchflow: { f1: 440, f2: 554.37, wave: 'triangle', dur: 0.085 },
          polygraph: { f1: 760, f2: 610, wave: 'sine', dur: 0.065 },
          vamptech: { f1: 310, f2: 620, wave: 'square', dur: 0.055 },
          volumebooster: { f1: 110, f2: 220, wave: 'triangle', dur: 0.08 },
          radionyx: { f1: 587, f2: 440, wave: 'sine', dur: 0.07 }
        };
        const sig = signatures[pitchOverride] || signatures.myroomsound;
        osc.type = sig.wave;
        osc.frequency.setValueAtTime(sig.f1, now);
        osc.frequency.exponentialRampToValueAtTime(sig.f2, now + sig.dur);
        const vol = sig.wave === 'square' ? 0.018 : 0.032;
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + sig.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + sig.dur + 0.01);
      } else if (type === 'toggle_on') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.06);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.075);
      } else if (type === 'toggle_off') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    } catch (_) {}
  }

  /* ---------- Optional RAM-Only Live Microphone Analyzer ---------- */
  let lastMicError = null;
  let silentAudioEl = null;

  async function toggleMic() {
    if (micActive) {
      stopMic();
      return { ok: false, stopped: true };
    }
    lastMicError = null;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      lastMicError = 'Unsupported';
      return { ok: false, error: lastMicError };
    }
    try {
      /* CRITICAL: Disable browser noiseSuppression & echoCancellation — Chrome's WebRTC NS actively erases hand claps while keeping voice! */
      try {
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        });
      } catch (_) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      const track = micStream.getAudioTracks && micStream.getAudioTracks()[0];
      if (!track || track.readyState !== 'live') {
        lastMicError = 'NotFoundError';
        stopMic();
        return { ok: false, error: lastMicError };
      }

      /* Ensure/resume AudioContext AFTER permission resolves (required on iOS Safari & Android Chrome) */
      const { ctx, analyser: an } = ensureAudio();
      if (ctx.state !== 'running') {
        await ctx.resume();
      }

      /* Chromium MediaStreamAudioSourceNode workaround: muted <audio> keeps stream active on all builds */
      try {
        silentAudioEl = document.createElement('audio');
        silentAudioEl.muted = true;
        silentAudioEl.srcObject = micStream;
        silentAudioEl.play().catch(() => {});
      } catch (_) {}

      /* Moderate +6 dB clean digital preamp (no clipping, no speaker SFX bleed) */
      micSource = ctx.createMediaStreamSource(micStream);
      micPreamp = ctx.createGain();
      micPreamp.gain.value = 2.0;
      micSource.connect(micPreamp);
      micPreamp.connect(an);
      micActive = true;
      return { ok: true, label: track.label || 'Mic' };
    } catch (err) {
      lastMicError = (err && err.name) || 'NotAllowedError';
      micActive = false;
      return { ok: false, error: lastMicError };
    }
  }

  function stopMic() {
    try {
      if (micSource) micSource.disconnect();
      if (micPreamp) micPreamp.disconnect();
      if (micStream) micStream.getTracks().forEach((t) => t.stop());
      if (silentAudioEl) {
        silentAudioEl.pause();
        silentAudioEl.srcObject = null;
      }
    } catch (_) {}
    micSource = null;
    micPreamp = null;
    micStream = null;
    silentAudioEl = null;
    micActive = false;
    clapState = 'idle';
    clapResult = null;
    clapCurve = [];
    const liveReadout = document.getElementById('clapReadout');
    if (liveReadout) {
      liveReadout.textContent = '';
      liveReadout.classList.remove('visible');
    }
    window.dispatchEvent(new CustomEvent('techonotech:clap-clear'));
  }

  /* ---------- Audio Telemetry Sampler ---------- */
  let prevRawPeak = 0;
  function sampleAudio() {
    if (!analyser || (!micActive && !externalOscActive)) {
      state.level *= 0.9;
      state.peak *= 0.85;
      state.bass *= 0.9;
      state.mid *= 0.9;
      state.high *= 0.9;
      state.db = -60;
      prevRawPeak = 0;
      return;
    }
    analyser.getByteFrequencyData(fftData);
    analyser.getByteTimeDomainData(timeData);

    let sumSq = 0;
    let peakSample = 0;
    if (typeof analyser.getFloatTimeDomainData === 'function' && floatTimeData) {
      analyser.getFloatTimeDomainData(floatTimeData);
      for (let i = 0; i < floatTimeData.length; i++) {
        const v = floatTimeData[i];
        sumSq += v * v;
        const av = Math.abs(v);
        if (av > peakSample) peakSample = av;
      }
    } else {
      for (let i = 0; i < timeData.length; i++) {
        const v = (timeData[i] - 128) / 128;
        sumSq += v * v;
        const av = Math.abs(v);
        if (av > peakSample) peakSample = av;
      }
    }
    const sampleLen = floatTimeData ? floatTimeData.length : timeData.length;
    const rms = Math.sqrt(sumSq / sampleLen);
    const boosted = Math.min(1, rms * 5.2);
    state.level = state.level * 0.55 + boosted * 0.45;
    state.peak = Math.min(1, peakSample * 1.8);
    state.db = rms > 0.0001 ? Math.max(-60, Math.round(20 * Math.log10(rms))) : -60;

    let b = 0, m = 0, h = 0;
    for (let i = 1; i < 16; i++) b += fftData[i];
    for (let i = 16; i < 96; i++) m += fftData[i];
    for (let i = 96; i < 240; i++) h += fftData[i];
    state.bass = Math.min(1, b / (15 * 190));
    state.mid = Math.min(1, m / (80 * 170));
    state.high = Math.min(1, h / (144 * 140));

    /* Always show live dB readout on oscilloscope while mic is active (unless frozen clap result is shown) */
    const liveReadout = document.getElementById('clapReadout');
    if (liveReadout && micActive && clapState !== 'result') {
      if (clapState === 'calibrating') {
        liveReadout.textContent = `CALIBRATING · ${state.db} dB`;
      } else if (clapState === 'armed') {
        liveReadout.textContent = `READY · ${state.db} dB`;
      } else if (clapState === 'measuring') {
        liveReadout.textContent = `MEASURING...`;
      } else {
        liveReadout.textContent = `MIC LIVE · ${state.db} dB`;
      }
      liveReadout.classList.add('visible');
    }

    /* Clean 3-stage Clap Impulse Test: calibrating (600ms) -> armed -> measuring -> result */
    const nowMs = performance.now();
    if (clapState === 'calibrating') {
      const calElapsed = nowMs - clapPhaseStart;
      /* Ignore first 150ms (mouse click / tap), then sample true room baseline for 450ms */
      if (calElapsed >= 150) {
        if (peakSample > clapBaselinePeak) clapBaselinePeak = peakSample;
        clapBaselineRms = clapBaselineRms * 0.8 + rms * 0.2;
      }
      if (calElapsed >= 600) {
        clapState = 'armed';
        clapPhaseStart = nowMs;
        window.dispatchEvent(new CustomEvent('techonotech:clap-armed'));
      }
    } else if (clapState === 'armed') {
      /* Trigger ONLY when signal clearly exceeds calibrated room baseline (+8 dB above ambient peak) */
      const triggerLevel = Math.max(0.05, Math.min(0.65, clapBaselinePeak * 2.4));
      if (peakSample > triggerLevel && peakSample > prevRawPeak * 1.35) {
        clapState = 'measuring';
        clapPeakTime = nowMs;
        const unboostedPeak = Math.min(1, peakSample / 2.0);
        clapPeakDb = Math.max(-42, Math.min(0, Math.round(20 * Math.log10(Math.max(0.0005, unboostedPeak)))));
        clapCurve = [1.0];
        triggerPcbBurst(null, null, true);
        triggerPcbBurst(null, null, true);
      }
    } else if (clapState === 'measuring') {
      const elapsed = (nowMs - clapPeakTime) / 1000;
      const normAmp = Math.min(1, Math.max(rms * 5.0, peakSample * 1.2));
      clapCurve.push(normAmp);
      const quietThreshold = Math.max(0.008, clapBaselineRms * 1.9);
      if ((rms < quietThreshold && elapsed > 0.22) || elapsed >= 1.35) {
        const decaySec = Math.max(0.22, Math.min(1.8, elapsed * 1.12));
        clapResult = {
          peakDb: clapPeakDb,
          decaySec: Number(decaySec.toFixed(2)),
          curve: clapCurve.slice(0, 72)
        };
        clapState = 'result';
        clapResultUntil = nowMs + 6500;
        window.dispatchEvent(new CustomEvent('techonotech:clap', { detail: clapResult }));
      }
    } else if (clapState === 'result' && nowMs > clapResultUntil) {
      clapState = 'idle';
      clapResult = null;
      window.dispatchEvent(new CustomEvent('techonotech:clap-clear'));
    }

    /* Ambient clap / transient impulse detector (idle mode only) */
    if (clapState === 'idle' && peakSample > 0.24 && peakSample - prevRawPeak > 0.12) {
      triggerPcbBurst(null, null, true);
    }
    prevRawPeak = peakSample;
  }

  /* ==========================================================================
     Interactive Onyx Motherboard / PCB Canvas (45-deg precision traces)
     ========================================================================== */
  const canvas = document.getElementById('pcbCanvas');
  const traces = [];
  const pulses = [];
  const pads = [];
  let cw = 0;
  let ch = 0;
  let pointer = { x: -9999, y: -9999, active: false };

  function buildMotherboard() {
    traces.length = 0;
    pads.length = 0;
    pulses.length = 0;
    if (!cw || !ch) return;

    const grid = cw < 700 ? 44 : 52;
    const cols = Math.ceil(cw / grid) + 1;
    const rows = Math.ceil(ch / grid) + 1;
    const traceCount = cw < 700 ? 28 : 54;

    /* 8 compass directions for authentic 45-degree PCB routing */
    const dirs = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1]
    ];

    /* Deterministic pseudo-random so layout looks engineered, not chaotic */
    let seed = 133742;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < traceCount; i++) {
      let gx = Math.floor(rand() * cols);
      let gy = Math.floor(rand() * rows);
      const pts = [{ x: gx * grid, y: gy * grid }];
      let dirIdx = Math.floor(rand() * 4); // start orthogonal
      const segments = 3 + Math.floor(rand() * 4);

      for (let s = 0; s < segments; s++) {
        const len = 1 + Math.floor(rand() * 3);
        const [dx, dy] = dirs[dirIdx];
        const nx = Math.max(0, Math.min(cols, gx + dx * len));
        const ny = Math.max(0, Math.min(rows, gy + dy * len));
        if (nx !== gx || ny !== gy) {
          gx = nx;
          gy = ny;
          pts.push({ x: gx * grid, y: gy * grid });
        }
        /* Alternate orthogonal <-> 45-deg bends like real PCB routing */
        dirIdx = s % 2 === 0
          ? 4 + Math.floor(rand() * 4)
          : Math.floor(rand() * 4);
      }

      if (pts.length >= 2) {
        let totalLen = 0;
        const segLens = [];
        for (let k = 0; k < pts.length - 1; k++) {
          const d = Math.hypot(pts[k + 1].x - pts[k].x, pts[k + 1].y - pts[k].y);
          segLens.push(d);
          totalLen += d;
        }
        if (totalLen > 60) {
          const isViolet = i % 3 === 0;
          traces.push({
            pts,
            segLens,
            totalLen,
            color: isViolet ? 'violet' : 'orange',
            width: rand() > 0.78 ? 1.45 : 1.0
          });
          pads.push({ x: pts[0].x, y: pts[0].y, r: 2.6, color: isViolet ? 'violet' : 'orange' });
          pads.push({ x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, r: 3.1, hollow: true, color: isViolet ? 'violet' : 'orange' });
        }
      }
    }

    /* Seed gentle ambient background pulses */
    for (let p = 0; p < Math.min(18, traces.length); p++) {
      spawnPulse(Math.floor(Math.random() * traces.length), false);
    }
  }

  function spawnPulse(traceIdx, boosted) {
    const tr = traces[traceIdx];
    if (!tr) return;
    pulses.push({
      traceIdx,
      dist: Math.random() < 0.5 ? 0 : tr.totalLen,
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: (boosted ? 210 : 58) + Math.random() * (boosted ? 150 : 62),
      tail: boosted ? 78 : 42,
      life: boosted ? 1.0 : 0.65,
      boosted: !!boosted,
      color: tr.color
    });
    if (pulses.length > 90) pulses.shift();
  }

  function triggerPcbBurst(px, py, isAudioSurge) {
    if (!traces.length) return;
    if (px != null && py != null) {
      /* Energize nearest traces to pointer/click */
      const scored = traces.map((tr, idx) => {
        let best = Infinity;
        for (const pt of tr.pts) {
          const d = Math.hypot(pt.x - px, pt.y - py);
          if (d < best) best = d;
        }
        return { idx, best };
      }).sort((a, b) => a.best - b.best);

      const count = isAudioSurge ? 10 : 6;
      for (let i = 0; i < Math.min(count, scored.length); i++) {
        spawnPulse(scored[i].idx, true);
      }
    } else {
      for (let i = 0; i < Math.min(10, traces.length); i++) {
        spawnPulse(Math.floor(Math.random() * traces.length), true);
      }
    }
  }

  function pointOnTrace(tr, targetDist) {
    let acc = 0;
    const clamped = Math.max(0, Math.min(tr.totalLen, targetDist));
    for (let i = 0; i < tr.segLens.length; i++) {
      const len = tr.segLens[i];
      if (acc + len >= clamped || i === tr.segLens.length - 1) {
        const ratio = len > 0 ? (clamped - acc) / len : 0;
        return {
          x: tr.pts[i].x + (tr.pts[i + 1].x - tr.pts[i].x) * ratio,
          y: tr.pts[i].y + (tr.pts[i + 1].y - tr.pts[i].y) * ratio
        };
      }
      acc += len;
    }
    return tr.pts[0];
  }

  function updateHeaderVu() {
    const leds = document.querySelectorAll('#headerVu .vu-seg');
    if (!leds.length) return;
    const energy = Math.max(state.level, state.peak * 0.75);
    const litCount = Math.round(energy * leds.length);
    leds.forEach((seg, idx) => {
      seg.classList.toggle('lit', idx < litCount);
    });
  }

  const reducedMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastTime = performance.now();
  let lastPointerSpawn = 0;

  function renderFrame(now) {
    if (document.hidden) {
      lastTime = now;
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    /* Rolling FPS meter */
    fpsFrames++;
    if (now - fpsLastCheck >= 500) {
      currentFps = Math.min(144, Math.round((fpsFrames * 1000) / (now - fpsLastCheck)));
      fpsFrames = 0;
      fpsLastCheck = now;
      const fpsEl = document.getElementById('telFps');
      if (fpsEl) fpsEl.textContent = `${currentFps} FPS`;
      const srEl = document.getElementById('telSample');
      if (srEl) {
        srEl.textContent = audioCtx
          ? `${(audioCtx.sampleRate / 1000).toFixed(1)} kHz RAM`
          : 'RAM READY';
      }
    }

    sampleAudio();
    updateHeaderVu();

    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, cw, ch);

      const audioBoost = state.level * 1.15 + (overclock ? 0.38 : 0);

      /* Subtle radial silicon processor halo in upper-right behind monitor */
      const cx = cw * 0.72;
      const cy = Math.min(340, ch * 0.35);
      const rCore = 170 + audioBoost * 110;
      const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, rCore);
      coreGrad.addColorStop(0, `rgba(255, 106, 0, ${0.06 + audioBoost * 0.14})`);
      coreGrad.addColorStop(0.55, `rgba(139, 92, 246, ${0.035 + state.mid * 0.08})`);
      coreGrad.addColorStop(1, 'rgba(8, 8, 10, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, cw, ch);

      /* Draw etched PCB copper traces */
      for (let i = 0; i < traces.length; i++) {
        const tr = traces[i];
        let proximity = 0;
        if (pointer.active) {
          for (const pt of tr.pts) {
            const d = Math.hypot(pt.x - pointer.x, pt.y - pointer.y);
            if (d < 170) proximity = Math.max(proximity, 1 - d / 170);
          }
        }
        const baseAlpha = 0.055 + proximity * 0.22 + audioBoost * 0.12;
        ctx.beginPath();
        ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
        for (let k = 1; k < tr.pts.length; k++) {
          ctx.lineTo(tr.pts[k].x, tr.pts[k].y);
        }
        if (proximity > 0.12 || audioBoost > 0.08) {
          ctx.strokeStyle = tr.color === 'violet'
            ? `rgba(167, 139, 250, ${baseAlpha})`
            : `rgba(255, 106, 0, ${baseAlpha})`;
        } else {
          ctx.strokeStyle = `rgba(255, 255, 255, ${baseAlpha})`;
        }
        ctx.lineWidth = tr.width;
        ctx.stroke();
      }

      /* Draw precision PCB vias / solder pads */
      for (let i = 0; i < pads.length; i++) {
        const pad = pads[i];
        let prox = 0;
        if (pointer.active) {
          const d = Math.hypot(pad.x - pointer.x, pad.y - pointer.y);
          if (d < 150) prox = 1 - d / 150;
        }
        const alpha = 0.09 + prox * 0.45 + audioBoost * 0.22;
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, pad.r + audioBoost * 1.1, 0, Math.PI * 2);
        const col = pad.color === 'violet'
          ? `rgba(167, 139, 250, ${alpha})`
          : `rgba(255, 106, 0, ${alpha})`;
        if (pad.hollow) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        } else {
          ctx.fillStyle = col;
          ctx.fill();
        }
      }

      /* Spawn audio-driven or overclock signal pulses */
      if (overclock && Math.random() < 0.35) {
        spawnPulse(Math.floor(Math.random() * traces.length), true);
      }
      if ((micActive || externalOscActive) && state.level > 0.08 && Math.random() < 0.28 + state.level * 0.5) {
        spawnPulse(Math.floor(Math.random() * traces.length), true);
      }

      /* Animate traveling electrical pulses along copper traces (skip motion when reduced-motion preferred and audio inactive) */
      const allowMotion = !(reducedMotionQuery && reducedMotionQuery.matches) || micActive || externalOscActive || overclock;
      if (allowMotion) {
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          const tr = traces[p.traceIdx];
          if (!tr) {
            pulses.splice(i, 1);
            continue;
          }
          const speedMult = (overclock ? 2.8 : 1) + audioBoost * 2.2;
          p.dist += p.dir * p.speed * speedMult * dt;

          const head = pointOnTrace(tr, p.dist);
          const tail = pointOnTrace(tr, p.dist - p.dir * p.tail);

          const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          const rgb = p.color === 'violet' ? '167, 139, 250' : '255, 106, 0';
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(1, `rgba(${rgb}, ${p.boosted ? 0.85 : 0.45})`);

          ctx.beginPath();
          ctx.moveTo(tail.x, tail.y);
          ctx.lineTo(head.x, head.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.boosted ? 2.1 : 1.3;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(head.x, head.y, p.boosted ? 2.6 : 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${p.boosted ? 0.95 : 0.65})`;
          ctx.fill();

          if (p.dist < -p.tail || p.dist > tr.totalLen + p.tail) {
            if (p.boosted) {
              pulses.splice(i, 1);
            } else {
              p.traceIdx = Math.floor(Math.random() * traces.length);
              const nextTr = traces[p.traceIdx];
              p.color = nextTr.color;
              p.dir = Math.random() < 0.5 ? 1 : -1;
              p.dist = p.dir === 1 ? 0 : nextTr.totalLen;
            }
          }
        }
      }
    }

    if (!document.hidden) {
      requestAnimationFrame(renderFrame);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      lastTime = performance.now();
      requestAnimationFrame(renderFrame);
    }
  });

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildMotherboard();
  }

  if (canvas) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      const now = performance.now();
      if (now - lastPointerSpawn > 240) {
        lastPointerSpawn = now;
        triggerPcbBurst(e.clientX, e.clientY, false);
      }
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      triggerPcbBurst(e.clientX, e.clientY, true);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      pointer.active = false;
    });
  }

  requestAnimationFrame(renderFrame);

  async function armClapTest() {
    if (clapState === 'calibrating' || clapState === 'armed' || clapState === 'measuring') {
      clapState = 'idle';
      clapResult = null;
      clapCurve = [];
      return { ok: true, cancelled: true };
    }
    if (!micActive) {
      const res = await toggleMic();
      if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'NotAllowedError' };
    } else if (audioCtx && audioCtx.state !== 'running') {
      await audioCtx.resume();
    }
    /* Start fresh 600ms room baseline calibration (zero stale results) */
    clapState = 'calibrating';
    clapPhaseStart = performance.now();
    clapBaselinePeak = 0.015;
    clapBaselineRms = 0.005;
    clapResult = null;
    clapCurve = [];
    return { ok: true, calibrating: true };
  }

  window.TECHONOTECH_ENGINE = {
    ensureAudio,
    getAnalyser: () => ensureAudio().analyser,
    getState: () => state,
    getTimeData: () => timeData,
    getFftData: () => fftData,
    isLive: () => micActive || externalOscActive,
    isMicActive: () => micActive,
    setExternalAudioActive: (active) => { externalOscActive = !!active; },
    toggleMic,
    stopMic,
    armClapTest,
    getClapState: () => clapState,
    getClapResult: () => clapResult,
    setOverclock: (on) => {
      overclock = !!on;
      document.body.classList.toggle('overclock-mode', overclock);
      if (overclock) {
        triggerPcbBurst(null, null, true);
        triggerPcbBurst(null, null, true);
      }
      playSfx(overclock ? 'toggle_on' : 'toggle_off');
      return overclock;
    },
    isOverclock: () => overclock,
    getFps: () => currentFps,
    setSfx: (on) => {
      sfxEnabled = !!on;
      if (sfxEnabled) playSfx('toggle_on');
    },
    isSfxEnabled: () => sfxEnabled,
    playSfx,
    triggerBurst: triggerPcbBurst
  };
})();
