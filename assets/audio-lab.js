/* ==========================================================================
   techonotech — Interactive Hardware Lab
   Routes real Web Audio oscillators into TECHONOTECH_ENGINE analyser so the
   motherboard PCB & Hero Oscilloscope react live, with tactile rotary knobs.
   ========================================================================== */

(function () {
  function getEngine() {
    return window.TECHONOTECH_ENGINE;
  }

  function getAudioNodes() {
    const eng = getEngine();
    if (eng) return eng.ensureAudio();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!window._fallbackCtx) window._fallbackCtx = new Ctx();
    return { ctx: window._fallbackCtx, analyser: null };
  }

  /* ---------- Interactive Hardware Rotary Knob Helper ---------- */
  function attachRotaryKnob(knobEl, rangeEl, onChange) {
    if (!knobEl || !rangeEl) return;
    const min = Number(rangeEl.min);
    const max = Number(rangeEl.max);
    const step = Number(rangeEl.step) || 1;
    let dragging = false;
    let startY = 0;
    let startVal = Number(rangeEl.value);
    let lastTick = startVal;

    knobEl.setAttribute('aria-valuemin', String(min));
    knobEl.setAttribute('aria-valuemax', String(max));

    function syncVisual(val) {
      const ratio = (val - min) / (max - min);
      const deg = -135 + ratio * 270;
      knobEl.style.setProperty('--knob-deg', `${deg.toFixed(1)}deg`);
      knobEl.style.setProperty('--knob-pct', `${(ratio * 100).toFixed(1)}%`);
      knobEl.setAttribute('aria-valuenow', String(val));
    }

    function setValue(nextVal) {
      const snapped = Math.round(nextVal / step) * step;
      const clamped = Math.max(min, Math.min(max, snapped));
      if (clamped !== Number(rangeEl.value)) {
        rangeEl.value = clamped;
        syncVisual(clamped);
        onChange(clamped);
        const eng = getEngine();
        if (eng && Math.abs(clamped - lastTick) >= (max - min) * 0.04) {
          lastTick = clamped;
          eng.playSfx('tick', 420 + ((clamped - min) / (max - min)) * 520);
        }
      }
    }

    knobEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      startY = e.clientY;
      startVal = Number(rangeEl.value);
      knobEl.setPointerCapture(e.pointerId);
      knobEl.classList.add('grabbing');
      e.preventDefault();
    });

    knobEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const deltaPx = startY - e.clientY;
      const span = max - min;
      setValue(startVal + (deltaPx / 150) * span);
    });

    function endDrag() {
      dragging = false;
      knobEl.classList.remove('grabbing');
    }
    knobEl.addEventListener('pointerup', endDrag);
    knobEl.addEventListener('pointercancel', endDrag);

    knobEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      const inc = Math.max(step, Math.round((max - min) / 40));
      setValue(Number(rangeEl.value) + dir * inc);
    }, { passive: false });

    knobEl.addEventListener('keydown', (e) => {
      const small = Math.max(step, Math.round((max - min) / 50));
      const large = Math.max(step, Math.round((max - min) / 10));
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        setValue(Number(rangeEl.value) + small);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setValue(Number(rangeEl.value) - small);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        setValue(Number(rangeEl.value) + large);
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        setValue(Number(rangeEl.value) - large);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setValue(min);
      } else if (e.key === 'End') {
        e.preventDefault();
        setValue(max);
      }
    });

    rangeEl.addEventListener('input', () => {
      const v = Number(rangeEl.value);
      syncVisual(v);
      onChange(v);
    });

    syncVisual(Number(rangeEl.value));
  }

  /* ---------- Tool 1: Speaker Resonant Pulse (Resonix Preview) ---------- */
  let speakerOsc = null;
  let speakerGain = null;
  let speakerRunning = false;

  const speakerSlider = document.getElementById('speakerFreq');
  const speakerKnob = document.getElementById('speakerKnob');
  const speakerVal = document.getElementById('speakerFreqVal');
  const speakerBtn = document.getElementById('speakerToggle');

  function syncExternalFlag() {
    const eng = getEngine();
    if (eng) eng.setExternalAudioActive(speakerRunning || tinRunning);
  }

  function stopSpeaker() {
    if (speakerOsc && speakerGain) {
      const { ctx } = getAudioNodes();
      const now = ctx.currentTime;
      speakerGain.gain.cancelScheduledValues(now);
      speakerGain.gain.setTargetAtTime(0.0001, now, 0.03);
      const oscRef = speakerOsc;
      setTimeout(() => {
        try { oscRef.stop(); oscRef.disconnect(); } catch (_) {}
      }, 120);
    }
    speakerOsc = null;
    speakerGain = null;
    speakerRunning = false;
    syncExternalFlag();
    if (speakerBtn) {
      speakerBtn.classList.remove('running');
      speakerBtn.dataset.state = 'idle';
      updateToolButtonsText();
    }
  }

  function onSpeakerFreqChange(hz) {
    if (speakerVal) speakerVal.textContent = hz;
    if (speakerRunning && speakerOsc) {
      const { ctx } = getAudioNodes();
      speakerOsc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.02);
    }
  }

  if (speakerSlider && speakerVal && speakerBtn) {
    attachRotaryKnob(speakerKnob, speakerSlider, onSpeakerFreqChange);

    speakerBtn.addEventListener('click', () => {
      if (speakerRunning) {
        stopSpeaker();
        return;
      }
      stopTinnitus();
      const { ctx, analyser } = getAudioNodes();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Number(speakerSlider.value), ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 0.08);
      osc.connect(gain);
      if (analyser) gain.connect(analyser);
      gain.connect(ctx.destination);
      osc.start();

      speakerOsc = osc;
      speakerGain = gain;
      speakerRunning = true;
      syncExternalFlag();
      if (getEngine()) getEngine().triggerBurst(null, null, true);
      speakerBtn.classList.add('running');
      speakerBtn.dataset.state = 'running';
      updateToolButtonsText();
    });
  }

  /* ---------- Tool 2: Tinnitus Pitch Matcher (CalmHz Preview) ---------- */
  let tinOsc = null;
  let tinGain = null;
  let tinRunning = false;

  const tinSlider = document.getElementById('tinnitusFreq');
  const tinKnob = document.getElementById('tinnitusKnob');
  const tinVal = document.getElementById('tinnitusFreqVal');
  const tinBtn = document.getElementById('tinnitusToggle');

  function stopTinnitus() {
    if (tinOsc && tinGain) {
      const { ctx } = getAudioNodes();
      const now = ctx.currentTime;
      tinGain.gain.cancelScheduledValues(now);
      tinGain.gain.setTargetAtTime(0.0001, now, 0.04);
      const oscRef = tinOsc;
      setTimeout(() => {
        try { oscRef.stop(); oscRef.disconnect(); } catch (_) {}
      }, 140);
    }
    tinOsc = null;
    tinGain = null;
    tinRunning = false;
    syncExternalFlag();
    if (tinBtn) {
      tinBtn.classList.remove('running');
      tinBtn.dataset.state = 'idle';
      updateToolButtonsText();
    }
  }

  function onTinnitusFreqChange(hz) {
    if (tinVal) tinVal.textContent = hz >= 1000 ? (hz / 1000).toFixed(2) + ' kHz' : hz + ' Hz';
    if (tinRunning && tinOsc) {
      const { ctx } = getAudioNodes();
      tinOsc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.02);
    }
  }

  if (tinSlider && tinVal && tinBtn) {
    attachRotaryKnob(tinKnob, tinSlider, onTinnitusFreqChange);

    tinBtn.addEventListener('click', () => {
      if (tinRunning) {
        stopTinnitus();
        return;
      }
      stopSpeaker();
      const { ctx, analyser } = getAudioNodes();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Number(tinSlider.value), ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.14);
      osc.connect(gain);
      if (analyser) gain.connect(analyser);
      gain.connect(ctx.destination);
      osc.start();

      tinOsc = osc;
      tinGain = gain;
      tinRunning = true;
      syncExternalFlag();
      if (getEngine()) getEngine().triggerBurst(null, null, true);
      tinBtn.classList.add('running');
      tinBtn.dataset.state = 'running';
      updateToolButtonsText();
    });
  }

  /* ---------- Tool 3: Room Echo RT60 Quick Estimator (MyRoomSound Preview) ---------- */
  const roomAreaSlider = document.getElementById('roomArea');
  const roomAreaKnob = document.getElementById('roomAreaKnob');
  const roomAreaOut = document.getElementById('roomAreaVal');
  const roomSurface = document.getElementById('roomSurface');
  const rt60Out = document.getElementById('rt60Val');
  const rt60Badge = document.getElementById('rt60Badge');

  function calcRT60() {
    if (!roomAreaSlider || !roomSurface || !rt60Out) return;
    const area = Number(roomAreaSlider.value);
    const height = 2.6;
    const volume = area * height;
    const side = Math.sqrt(area);
    const totalSurface = 2 * area + 4 * side * height;
    const alpha = Number(roomSurface.value);
    const rt60 = Math.max(0.18, Math.min(2.4, (0.161 * volume) / (totalSurface * alpha)));
    roomAreaOut.textContent = area + ' m²';
    rt60Out.textContent = rt60.toFixed(2) + ' s';

    const lang = window.TECHONOTECH_LANG || 'en';
    const t = window.TECHONOTECH_I18N ? window.TECHONOTECH_I18N.t : (k) => k;
    let label = '';
    let color = '#10b981';
    let bg = 'rgba(16, 185, 129, 0.14)';

    if (rt60 <= 0.42) {
      label = t('rt60_good', lang);
      color = '#10b981';
      bg = 'rgba(16, 185, 129, 0.14)';
    } else if (rt60 <= 0.75) {
      label = t('rt60_mid', lang);
      color = '#f59e0b';
      bg = 'rgba(245, 158, 11, 0.14)';
    } else {
      label = t('rt60_high', lang);
      color = '#ff6a00';
      bg = 'rgba(255, 106, 0, 0.16)';
    }

    if (rt60Badge) {
      rt60Badge.textContent = label;
      rt60Badge.style.color = color;
      rt60Badge.style.background = bg;
    }
  }

  if (roomAreaSlider && roomSurface) {
    attachRotaryKnob(roomAreaKnob, roomAreaSlider, calcRT60);
    roomSurface.addEventListener('change', () => {
      if (getEngine()) getEngine().playSfx('click');
      calcRT60();
    });
    calcRT60();
  }

  /* ---------- Live 12-Segment LED Meters inside Lab ---------- */
  function animateLabMeters() {
    if (document.hidden) return;
    const eng = getEngine();
    if (eng) {
      const st = eng.getState();
      const sLeds = document.querySelectorAll('#speakerVu .led-bar');
      const tLeds = document.querySelectorAll('#tinnitusVu .led-bar');
      const sActive = speakerRunning ? Math.max(0.35, st.level * 1.4) : (eng.isMicActive() ? st.bass : 0);
      const tActive = tinRunning ? Math.max(0.28, st.level * 1.3) : (eng.isMicActive() ? st.high : 0);

      sLeds.forEach((el, idx) => el.classList.toggle('on', idx < Math.round(sActive * sLeds.length)));
      tLeds.forEach((el, idx) => el.classList.toggle('on', idx < Math.round(tActive * tLeds.length)));
    }
    requestAnimationFrame(animateLabMeters);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) requestAnimationFrame(animateLabMeters);
  });
  requestAnimationFrame(animateLabMeters);

  function updateToolButtonsText() {
    const lang = window.TECHONOTECH_LANG || 'en';
    const t = window.TECHONOTECH_I18N ? window.TECHONOTECH_I18N.t : (k) => k;
    if (speakerBtn) {
      const active = speakerBtn.dataset.state === 'running';
      speakerBtn.textContent = active ? t('t1_stop', lang) : t('t1_play', lang);
    }
    if (tinBtn) {
      const active = tinBtn.dataset.state === 'running';
      tinBtn.textContent = active ? t('t2_stop', lang) : t('t2_play', lang);
    }
    calcRT60();
  }

  window.updateAudioLabLanguage = updateToolButtonsText;
  window.addEventListener('beforeunload', () => {
    stopSpeaker();
    stopTinnitus();
  });
})();
