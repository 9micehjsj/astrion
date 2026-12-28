(function () {
  "use strict";

  window.BW = window.BW || {};

  // Сюда при желании можно подложить свои локальные .mp3 / .wav файлы
  const CUSTOM_AUDIO_PATHS = {
    // sfx_ora: "audio/ora.wav",
    // sfx_muda: "audio/muda.wav",
    // music_lobby: "audio/sunset_jazz.mp3",
  };

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // 4 оригинальные многосекционные композиции в духе JoJo:
  // вступление (intro) -> куплет (verse) -> припев (chorus) -> бридж (bridge), затем смена на следующий трек!
  const TRACKS = [
    {
      id: "sunset_brass",
      title: "Зал Заката",
      bpm: 112,
      mood: "lobby",
      leadWave: "triangle",
      bassWave: "sawtooth",
      sections: [
        { name: "Интро", bars: [[57,60,64,67],[55,59,62,65]], lead: [69,0,72,74,76,0,72,0, 74,0,71,69,67,0,0,0], bass: [45,0,45,48, 43,0,43,47] },
        { name: "Куплет", bars: [[57,60,64],[53,57,60],[55,59,62],[52,55,59]], lead: [69,72,76,0,74,72,69,0, 65,69,72,0,71,69,67,0, 67,71,74,0,72,71,69,0, 76,0,74,72,71,0,0,0], bass: [45,45,48,45, 41,41,45,41, 43,43,47,43, 40,40,43,47] },
        { name: "Припев", bars: [[57,60,64,69],[53,57,60,65],[50,53,57,62],[52,56,59,64]], lead: [81,0,79,76,74,76,79,0, 77,0,76,74,72,74,76,0, 74,0,72,69,71,72,74,0, 76,76,79,76,71,0,0,0], bass: [45,45,52,45, 41,41,48,41, 38,38,45,38, 40,40,47,52] },
        { name: "Бридж", bars: [[55,59,62],[53,57,60],[52,55,59],[52,56,59]], lead: [74,0,72,71,72,0,74,0, 76,0,74,72,69,0,0,0, 71,0,69,67,69,0,71,0, 76,0,74,0,71,0,0,0], bass: [43,0,43,47, 41,0,41,45, 40,0,40,43, 40,47,52,0] },
      ],
    },
    {
      id: "cairo_funk",
      title: "Огни Каира",
      bpm: 124,
      mood: "lobby",
      leadWave: "square",
      bassWave: "triangle",
      sections: [
        { name: "Интро", bars: [[52,55,59],[53,56,60]], lead: [76,0,75,76,79,0,76,0, 77,0,76,73,72,0,0,0], bass: [40,0,40,43, 41,0,41,44] },
        { name: "Куплет", bars: [[52,55,59],[50,53,57],[48,52,55],[52,56,59]], lead: [64,67,71,0,69,67,64,0, 62,65,69,0,67,65,62,0, 60,64,67,0,69,67,64,0, 71,0,72,71,68,0,0,0], bass: [40,40,47,40, 38,38,45,38, 36,36,43,36, 40,44,47,40] },
        { name: "Припев", bars: [[52,55,59,64],[55,59,62,67],[53,57,60,65],[52,56,59,64]], lead: [76,76,79,83,81,79,76,0, 79,79,81,79,74,76,79,0, 77,77,80,77,72,74,77,0, 76,79,83,79,76,0,0,0], bass: [40,52,40,47, 43,55,43,50, 41,53,41,48, 40,52,47,44] },
        { name: "Бридж", bars: [[53,57,60],[52,55,59]], lead: [72,74,76,77,79,0,76,0, 74,72,71,68,64,0,0,0], bass: [41,41,45,48, 40,40,47,52] },
      ],
    },
    {
      id: "midnight_cell",
      title: "Ночная Камера",
      bpm: 102,
      mood: "story",
      leadWave: "triangle",
      bassWave: "sine",
      sections: [
        { name: "Интро", bars: [[50,53,57],[48,51,55]], lead: [62,0,65,69,67,0,65,0, 63,0,62,60,58,0,0,0], bass: [38,0,38,0, 36,0,36,0] },
        { name: "Куплет", bars: [[50,53,57],[46,50,53],[48,52,55],[45,49,52]], lead: [69,0,67,65,62,0,65,0, 65,0,62,58,62,0,0,0, 67,0,65,64,60,0,64,0, 69,0,67,64,61,0,0,0], bass: [38,0,45,0, 34,0,41,0, 36,0,43,0, 33,0,40,0] },
        { name: "Припев", bars: [[50,53,57,62],[48,52,55,60],[46,50,53,58],[45,49,52,57]], lead: [74,0,72,69,70,72,74,0, 72,0,69,67,69,0,0,0, 70,0,69,65,67,69,70,0, 69,0,67,64,69,0,0,0], bass: [38,45,38,45, 36,43,36,43, 34,41,34,41, 33,40,33,40] },
      ],
    },
    {
      id: "stardust_brawl",
      title: "Звёздный Поединок",
      bpm: 146,
      mood: "battle",
      leadWave: "sawtooth",
      bassWave: "square",
      sections: [
        { name: "Интро", bars: [[57,60,64],[58,62,65]], lead: [69,69,72,69,76,0,74,0, 70,70,74,70,77,0,76,0], bass: [45,45,45,45, 46,46,46,46] },
        { name: "Припев", bars: [[57,60,64],[55,59,62],[53,57,60],[52,56,59]], lead: [81,0,81,79,76,79,81,0, 79,0,79,76,74,76,79,0, 77,0,77,74,72,74,77,0, 76,79,83,79,76,0,71,0], bass: [45,45,52,45, 43,43,50,43, 41,41,48,41, 40,40,47,52] },
        { name: "Бридж", bars: [[50,53,57],[52,56,59]], lead: [74,77,81,77,74,72,69,0, 76,80,83,80,76,74,71,0], bass: [38,50,38,50, 40,52,40,52] },
      ],
    },
  ];

  function createAudioSystem() {
    let ctx = null;
    let muted = false;
    let unlocked = false;
    let timerId = null;
    let trackIdx = 0;
    let sectionIdx = 0;
    let stepIdx = 0;
    let lastMood = "lobby";
    const customBuffers = {};

    function ensureContext() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function playTone(freq, duration, wave, gainVal, slideTo, delay) {
      if (muted || !freq) return;
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime + (delay || 0);
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = wave || "square";
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    function playNoise(duration, gainVal, cutoff) {
      if (muted) return;
      const ac = ensureContext();
      if (!ac) return;
      const len = Math.floor(ac.sampleRate * duration);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = cutoff || 1400;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(gainVal, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start();
    }

    function tickSequencer() {
      if (muted || !unlocked) return;
      const track = TRACKS[trackIdx];
      const sec = track.sections[sectionIdx];
      const stepSec = 60 / track.bpm / 2; // 8-я нота
      const leadNote = sec.lead[stepIdx];
      const bassStep = Math.floor(stepIdx / 2) % sec.bass.length;
      const chordIdx = Math.floor(stepIdx / 8) % sec.bars.length;

      // Ведущая мелодия
      if (leadNote) {
        const isChorus = sec.name === "Припев";
        playTone(midiToFreq(leadNote), stepSec * 0.92, track.leadWave, isChorus ? 0.042 : 0.03);
        if (isChorus) playTone(midiToFreq(leadNote + 12), stepSec * 0.55, "sine", 0.015);
      }

      // Басовая линия
      if (stepIdx % 2 === 0 && sec.bass[bassStep]) {
        playTone(midiToFreq(sec.bass[bassStep]), stepSec * 1.6, track.bassWave, 0.04);
      }

      // Аккордовый аккомпанемент (фанк/джаз-ритм)
      if (stepIdx % 8 === 0 || (sec.name === "Припев" && stepIdx % 8 === 4)) {
        for (const n of sec.bars[chordIdx]) {
          playTone(midiToFreq(n), stepSec * 2.2, "triangle", 0.016);
        }
      }

      // Ударные
      if (stepIdx % 4 === 0) playTone(95, 0.09, "sine", 0.07, 38);
      if (stepIdx % 4 === 2) playNoise(0.06, 0.032, 2200);
      if (sec.name === "Припев" && stepIdx % 2 === 1) playNoise(0.025, 0.014, 5200);

      stepIdx++;
      if (stepIdx >= sec.lead.length) {
        stepIdx = 0;
        sectionIdx++;
        // По окончании всех секций композиция сама сменяется на другую!
        if (sectionIdx >= track.sections.length) {
          sectionIdx = 0;
          if (lastMood === "battle") {
            // В бою чередуем боевой и динамичный треки
            trackIdx = trackIdx === 3 ? 1 : 3;
          } else {
            trackIdx = (trackIdx + 1) % TRACKS.length;
          }
        }
      }

      timerId = window.setTimeout(tickSequencer, stepSec * 1000);
    }

    function restartLoop() {
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (!muted && unlocked) tickSequencer();
    }

    function unlock() {
      ensureContext();
      if (!unlocked) {
        unlocked = true;
        restartLoop();
      }
    }

    function setMusicMode(mood) {
      if (lastMood === mood) return;
      lastMood = mood;
      const idx = TRACKS.findIndex((t) => t.mood === mood);
      if (idx >= 0) {
        trackIdx = idx;
        sectionIdx = 0;
        stepIdx = 0;
      }
      restartLoop();
    }

    function nextTrack() {
      unlock();
      trackIdx = (trackIdx + 1) % TRACKS.length;
      sectionIdx = 0;
      stepIdx = 0;
      restartLoop();
    }

    function toggleMute() {
      muted = !muted;
      if (!muted) unlock();
      restartLoop();
      return muted;
    }

    function playVoiceBlip(pitch, wave) {
      const jitter = (Math.random() - 0.5) * 28;
      playTone((pitch || 170) + jitter, 0.045, wave || "square", 0.028);
    }

    function playSfx(name) {
      const customKey = `sfx_${name}`;
      if (customBuffers[customKey]) {
        customBuffers[customKey].currentTime = 0;
        customBuffers[customKey].play().catch(() => {});
        return;
      }
      switch (name) {
        case "step": playNoise(0.03, 0.012, 700); break;
        case "select": playTone(520, 0.05, "square", 0.028); break;
        case "confirm": playTone(660, 0.07, "square", 0.035); playTone(880, 0.09, "triangle", 0.03, null, 0.05); break;
        case "door": playTone(210, 0.14, "sawtooth", 0.04, 95); playNoise(0.09, 0.025, 450); break;
        case "hit_light": playNoise(0.06, 0.06, 1600); playTone(220, 0.06, "square", 0.05, 80); break;
        case "hit_heavy": playNoise(0.11, 0.09, 950); playTone(165, 0.14, "sawtooth", 0.07, 48); break;
        case "block": playTone(460, 0.06, "triangle", 0.045, 290); break;
        case "stand_on":
          playTone(220, 0.22, "sawtooth", 0.055, 620);
          playTone(330, 0.24, "square", 0.035, 880, 0.03);
          break;
        case "barrage":
          for (let i = 0; i < 4; i++) playTone(260 + i * 35, 0.045, "square", 0.04, 120, i * 0.05);
          break;
        case "projectile": playTone(540, 0.12, "triangle", 0.045, 240); break;
        case "super":
          playTone(180, 0.35, "sawtooth", 0.07, 52);
          playTone(440, 0.28, "square", 0.05, 960, 0.06);
          playNoise(0.22, 0.06, 1200);
          break;
        case "ko":
          playTone(340, 0.22, "sawtooth", 0.07, 70);
          playNoise(0.32, 0.09, 700);
          break;
        case "victory":
          [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.18, "triangle", 0.05, null, i * 0.1));
          break;
      }
    }

    return {
      CUSTOM_AUDIO_PATHS,
      unlock,
      toggleMute,
      isMuted: () => muted,
      setMusicMode,
      nextTrack,
      getTrackInfo() {
        const t = TRACKS[trackIdx];
        const s = t.sections[sectionIdx];
        return { title: t.title, section: s.name, index: trackIdx + 1, total: TRACKS.length };
      },
      playVoiceBlip,
      playSfx,
    };
  }

  window.BW.Audio = { create: createAudioSystem };
})();