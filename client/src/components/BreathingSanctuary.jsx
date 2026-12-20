import React, { useState, useEffect, useRef } from 'react';
import { Heart, Volume2, VolumeX } from 'lucide-react';

const BreathingSanctuary = () => {
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathePhase, setBreathePhase] = useState('Inhale');
  const [breatheSeconds, setBreatheSeconds] = useState(4);

  useEffect(() => {
    let timer;
    if (isBreathing) {
      timer = setInterval(() => {
        setBreatheSeconds((prev) => {
          if (prev <= 1) {
            setBreathePhase((current) => {
              if (current === 'Inhale') return 'Hold';
              if (current === 'Hold') return 'Exhale';
              return 'Inhale';
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathePhase('Inhale');
      setBreatheSeconds(4);
    }
    return () => clearInterval(timer);
  }, [isBreathing]);

  const [activeSound, setActiveSound] = useState(null);
  const audioCtxRef = useRef(null);
  const soundNodesRef = useRef([]);
  const chimeTimerRef = useRef(null);

  const stopAllSounds = () => {
    if (chimeTimerRef.current) {
      clearTimeout(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    soundNodesRef.current.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {}
    });
    soundNodesRef.current = [];
    setActiveSound(null);
  };

  const playAmbient = (type) => {
    stopAllSounds();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    if (type === 'bowl') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(432, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 4.6);
      soundNodesRef.current.push(osc);
      setActiveSound('bowl');
      chimeTimerRef.current = setTimeout(() => setActiveSound(null), 4600);
    } else if (type === 'rain') {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        data[i] = (b0 + b1 + b2) * 0.06;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, ctx.currentTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
      soundNodesRef.current.push(noise);
      setActiveSound('rain');
    }
  };

  useEffect(() => {
    return () => stopAllSounds();
  }, []);

  return (
    <div className="rounded-3xl bg-white dark:bg-[#1e111b] border border-[#f0dbd7] dark:border-[#3e2237] p-8 sm:p-12 text-center card-soft-rose space-y-6">
      <p className="text-xs font-semibold tracking-widest text-[#8f2940] dark:text-rose-300 uppercase">
        Interactive Sanctuary Ritual
      </p>

      <h2 id="breathing-heading" className="font-editorial text-3xl sm:text-4xl text-stone-900 dark:text-rose-100 font-normal italic">
        Take a 60-Second Guided Breath
      </h2>

      <p className="text-base text-stone-700 dark:text-stone-300 max-w-lg mx-auto leading-relaxed">
        Allow yourself this brief pause. Watch the sacred circle expand and contract to restore autonomic nervous system calm.
      </p>

      <div className="py-4 flex flex-col items-center justify-center">
        <div
          aria-live="polite"
          className={`w-44 h-44 sm:w-48 sm:h-48 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-1000 shadow-xl ${
            isBreathing
              ? breathePhase === 'Inhale'
                ? 'scale-110 border-dustyRose bg-[#faecea] dark:bg-[#2a1725]'
                : breathePhase === 'Hold'
                ? 'scale-110 border-[#8f2940] bg-[#f7e0dc] dark:bg-[#381f32]'
                : 'scale-90 border-[#c98a96] bg-[#fdf9f7] dark:bg-[#22121e]'
              : 'scale-100 border-[#eed4cf] dark:border-[#3e2237] bg-[#fdf8f6] dark:bg-[#22121e]'
          }`}
        >
          <Heart aria-hidden="true" className={`w-6 h-6 text-[#8f2940] dark:text-rose-300 ${isBreathing ? 'animate-pulse fill-dustyRose/40' : ''}`} />
          <span className="font-editorial text-3xl font-normal italic text-stone-900 dark:text-rose-100 mt-1">
            {isBreathing ? breathePhase : 'Pause'}
          </span>
          <span className="text-xs text-[#8f2940] dark:text-rose-300 font-semibold tracking-widest mt-1">
            {isBreathing ? `${breatheSeconds}s` : 'Tap to Begin'}
          </span>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsBreathing(!isBreathing)}
            className="px-6 py-2.5 rounded-full bg-dustyRose hover:bg-dustyRose-hover text-white text-xs font-semibold uppercase tracking-wider shadow-md shadow-dustyRose/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            {isBreathing ? 'Pause Breathing' : 'Start Mindful Breath'}
          </button>

          <button
            type="button"
            onClick={() => playAmbient('bowl')}
            aria-pressed={activeSound === 'bowl'}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeSound === 'bowl'
                ? 'bg-stone-900 text-white shadow-md'
                : 'bg-[#faecea] dark:bg-[#2a1725] text-stone-900 dark:text-rose-100 hover:bg-[#f6deda] border border-[#e3c3bd] dark:border-pink-500/30'
            }`}
          >
            <Volume2 aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300" />
            <span><span aria-hidden="true">🔔 </span>432Hz Tibetan Chime</span>
          </button>

          <button
            type="button"
            onClick={() => playAmbient('rain')}
            aria-pressed={activeSound === 'rain'}
            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeSound === 'rain'
                ? 'bg-stone-900 text-white shadow-md'
                : 'bg-[#faecea] dark:bg-[#2a1725] text-stone-900 dark:text-rose-100 hover:bg-[#f6deda] border border-[#e3c3bd] dark:border-pink-500/30'
            }`}
          >
            <Volume2 aria-hidden="true" className="w-3.5 h-3.5 text-[#8f2940] dark:text-rose-300" />
            <span><span aria-hidden="true">🌧️ </span>Soothing Rain</span>
          </button>

          {activeSound && (
            <button
              type="button"
              onClick={stopAllSounds}
              aria-label="Stop ambient sound"
              title="Stop ambient sound"
              className="px-3.5 py-2.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-bold transition-colors cursor-pointer"
            >
              <VolumeX aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BreathingSanctuary;
