(function (global) {
  'use strict';

  var StoryApp = (global.StoryApp = global.StoryApp || {});
  var STORAGE_KEY = 'storyapp_sound_enabled';

  var ctx = null;
  var enabled = true;

  try {
    var saved = global.localStorage.getItem(STORAGE_KEY);
    if (saved === 'false') enabled = false;
  } catch (e) {
    enabled = true;
  }

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function isEnabled() {
    return enabled;
  }

  function setEnabled(nextVal) {
    enabled = Boolean(nextVal);
    try {
      global.localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch (e) {}
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function playTone(freq, duration, type, startOffset, gainVal) {
    var audio = ensureContext();
    if (!audio) return;
    var now = audio.currentTime + (startOffset || 0);
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /**
   * Âm thanh lật trang nhẹ nhàng bằng Web Audio API (filtered noise + warm tap)
   */
  function playPageFlip() {
    var audio = ensureContext();
    if (!audio) return;
    try {
      var duration = 0.095;
      var bufferSize = Math.floor(audio.sampleRate * duration);
      var buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < bufferSize; i += 1) {
        var env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.35;
      }

      var noise = audio.createBufferSource();
      noise.buffer = buffer;

      var filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, audio.currentTime);
      filter.Q.setValueAtTime(1.2, audio.currentTime);

      var gain = audio.createGain();
      gain.gain.setValueAtTime(0.14, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      noise.start();
    } catch (e) {}
  }

  function playCorrect() {
    playTone(523.25, 0.14, 'triangle', 0, 0.09);
    playTone(659.25, 0.15, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.24, 'triangle', 0.16, 0.1);
  }

  function playWrong() {
    playTone(260, 0.14, 'sine', 0, 0.08);
    playTone(210, 0.18, 'sine', 0.11, 0.08);
  }

  function playUnlock() {
    playTone(587.33, 0.12, 'sine', 0, 0.07);
    playTone(739.99, 0.12, 'sine', 0.07, 0.07);
    playTone(880, 0.16, 'sine', 0.14, 0.08);
    playTone(1174.66, 0.26, 'sine', 0.21, 0.07);
  }

  function playFanfare() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i += 1) {
      playTone(notes[i], i === notes.length - 1 ? 0.38 : 0.15, 'triangle', i * 0.11, 0.1);
    }
  }

  StoryApp.Audio = {
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    toggle: toggle,
    playPageFlip: playPageFlip,
    playCorrect: playCorrect,
    playWrong: playWrong,
    playUnlock: playUnlock,
    playFanfare: playFanfare
  };
})(window);
