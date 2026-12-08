/* Web Audio graph, music, SFX and weather/biome ambience. */
export function createAudioSystem({
  windowRef = globalThis,
  getGameState = () => 'menu',
  getEnvironment = () => ({}),
  initialVolumes = {}
} = {}) {
  const AudioContextCtor = () => windowRef.AudioContext || windowRef.webkitAudioContext;
  const schedule = windowRef.setTimeout ? windowRef.setTimeout.bind(windowRef) : setTimeout;
  const cancel = windowRef.clearTimeout ? windowRef.clearTimeout.bind(windowRef) : clearTimeout;
  let context = null, master = null, noiseBuffer = null, musicGain = null;
  let sfxBus = null, weatherBus = null, musicTimer = null;
  let masterVolume = Number.isFinite(initialVolumes.master) ? initialVolumes.master : .55;
  let musicVolume = Number.isFinite(initialVolumes.music) ? initialVolumes.music : .4;
  let sfxVolume = Number.isFinite(initialVolumes.sfx) ? initialVolumes.sfx : .7;
  let weatherVolume = Number.isFinite(initialVolumes.weather) ? initialVolumes.weather : .6;
  let rainGain = null, windGain = null, weatherLfo = null;
  const ambient = { current:-1, nodes:{}, ready:false };

  const SND = {
    stone:['lowpass',1500,.9,.14],
    grass:['lowpass',800,.8,.16],
    wood:['bandpass',520,.9,.13],
    sand:['lowpass',2600,.5,.2],
    glass:['bandpass',4200,.8,.22],
    water:['bandpass',700,.7,.34]
  };

  function setGain(param, value, timeConstant = .04) {
    if (!param) return;
    if (context && typeof param.setTargetAtTime === 'function') {
      param.setTargetAtTime(value, context.currentTime, timeConstant);
    } else {
      param.value = value;
    }
  }

  function init() {
    if (context) return context;
    try {
      const Constructor = AudioContextCtor();
      if (typeof Constructor !== 'function') return null;
      context = new Constructor();
      master = context.createGain();
      master.gain.value = masterVolume;
      master.connect(context.destination);

      musicGain = context.createGain();
      musicGain.gain.value = musicVolume;
      musicGain.connect(master);

      sfxBus = context.createGain();
      sfxBus.gain.value = sfxVolume;
      sfxBus.connect(master);

      weatherBus = context.createGain();
      weatherBus.gain.value = weatherVolume;
      weatherBus.connect(master);

      noiseBuffer = context.createBuffer(1, context.sampleRate * .6, context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      startMusicLoop();
      return context;
    } catch {
      context = null;
      master = musicGain = sfxBus = weatherBus = noiseBuffer = null;
      return null;
    }
  }

  function startMusicLoop() {
    if (!context || musicTimer !== null) return;
    const notes = [196,220,247,262,294,330,349,392];
    const chords = [[0,2,4],[1,3,5],[2,4,6],[0,3,5]];
    let step = 0;
    function tick() {
      if (!context) { musicTimer = null; return; }
      if (musicVolume <= .01 || !musicGain || getGameState() === 'menu') {
        musicTimer = schedule(tick, 1800);
        return;
      }
      try {
        const at = context.currentTime, chord = chords[step % chords.length];
        for (let i = 0; i < 3; i++) {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const filter = context.createBiquadFilter();
          oscillator.type = i === 0 ? 'sine' : 'triangle';
          oscillator.frequency.value = notes[chord[i] % notes.length] * (i === 2 ? .5 : 1);
          filter.type = 'lowpass';
          filter.frequency.value = 900;
          gain.gain.setValueAtTime(.001, at);
          gain.gain.linearRampToValueAtTime(.03 * (1 - i * .2), at + .45);
          gain.gain.exponentialRampToValueAtTime(.001, at + 3.2);
          oscillator.connect(filter);
          filter.connect(gain);
          gain.connect(musicGain);
          oscillator.start(at);
          oscillator.stop(at + 3.4);
        }
        step++;
      } catch {}
      musicTimer = schedule(tick, 2800 + Math.random() * 900);
    }
    musicTimer = schedule(tick, 1600);
  }

  function resume() {
    if (context && context.state === 'suspended' && typeof context.resume === 'function') {
      return context.resume();
    }
    return Promise.resolve();
  }

  function sfx(kind, volume = 1, rate = 1) {
    if (!context) return;
    const sound = SND[kind] || SND.stone;
    const at = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    source.playbackRate.value = (rate || 1) * (.85 + Math.random() * .3);
    const filter = context.createBiquadFilter();
    filter.type = sound[0];
    filter.frequency.value = sound[1];
    filter.Q.value = sound[0] === 'bandpass' ? 3 : .7;
    const gain = context.createGain();
    gain.gain.setValueAtTime(sound[2] * volume, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + sound[3]);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus || master);
    source.start(at, Math.random() * .2, sound[3] + .05);
    if (kind === 'glass' || kind === 'wood') {
      const oscillator = context.createOscillator();
      const toneGain = context.createGain();
      oscillator.type = kind === 'glass' ? 'triangle' : 'sine';
      oscillator.frequency.value = kind === 'glass' ? 2400 + Math.random() * 600 : 180 + Math.random() * 40;
      toneGain.gain.setValueAtTime(.12 * volume, at);
      toneGain.gain.exponentialRampToValueAtTime(.001, at + sound[3]);
      oscillator.connect(toneGain);
      toneGain.connect(master);
      oscillator.start(at);
      oscillator.stop(at + sound[3] + .02);
    }
  }

  function pop() {
    if (!context) return;
    const at = context.currentTime;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(300, at);
    oscillator.frequency.exponentialRampToValueAtTime(110, at + .09);
    gain.gain.setValueAtTime(.09, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + .1);
    oscillator.connect(gain); gain.connect(master);
    oscillator.start(at); oscillator.stop(at + .12);
  }

  function oink() {
    if (!context) return;
    const at = context.currentTime;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(240, at);
    oscillator.frequency.linearRampToValueAtTime(130, at + .22);
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 700;
    gain.gain.setValueAtTime(.16, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + .25);
    oscillator.connect(filter); filter.connect(gain); gain.connect(master);
    oscillator.start(at); oscillator.stop(at + .27);
  }

  function voice(wave, f0, f1, duration, gainValue, filterFrequency, vibrato) {
    if (!context) return;
    const at = context.currentTime;
    const oscillator = context.createOscillator(), gain = context.createGain(), filter = context.createBiquadFilter();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(f0, at);
    oscillator.frequency.linearRampToValueAtTime(f1, at + duration);
    filter.type = 'lowpass'; filter.frequency.value = filterFrequency;
    gain.gain.setValueAtTime(gainValue, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + duration);
    if (vibrato) {
      const lfo = context.createOscillator(), lfoGain = context.createGain();
      lfo.frequency.value = vibrato;
      lfoGain.gain.value = f0 * .08;
      lfo.connect(lfoGain); lfoGain.connect(oscillator.frequency);
      lfo.start(at); lfo.stop(at + duration);
    }
    oscillator.connect(filter); filter.connect(gain); gain.connect(sfxBus || master);
    oscillator.start(at); oscillator.stop(at + duration + .02);
  }

  function noiseBurst(type, frequency, duration, gainValue) {
    if (!context) return;
    const at = context.currentTime;
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = type; filter.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + duration);
    source.connect(filter); filter.connect(gain); gain.connect(sfxBus || master);
    source.start(at, Math.random() * .1, duration + .02);
  }

  function sfxHurt() { voice('sawtooth',260,90,.2,.18,900); }
  function sfxEat() { for (let i=0;i<3;i++) schedule(() => noiseBurst('bandpass',900+i*200,.07,.35), i*110); }
  function sfxBoom(value) {
    const multiplier = value == null ? 1 : value;
    noiseBurst('lowpass',380,.9,.9*multiplier);
    voice('sine',90,30,.7,.5*multiplier,300);
  }
  function sfxMob(type, value) {
    const volume = value == null ? 1 : value;
    switch (type) {
      case 'pig': voice('sawtooth',250,130,.22,.14*volume,700); break;
      case 'cow': voice('sawtooth',140,95,.55,.16*volume,500,5); break;
      case 'sheep': voice('sawtooth',320,250,.5,.12*volume,900,22); break;
      case 'zombie': voice('sawtooth',95,60,.6,.16*volume,420,6); break;
      case 'skeleton': noiseBurst('bandpass',2600,.12,.3*volume); noiseBurst('bandpass',3200,.1,.25*volume); break;
      case 'wither_skeleton': noiseBurst('lowpass',780,.22,.38*volume); noiseBurst('bandpass',1900,.14,.24*volume); break;
      case 'magma_cube': noiseBurst('lowpass',420,.2,.34*volume); voice('sine',180,95,.18,.18*volume,250); break;
      case 'creeper': noiseBurst('highpass',3000,.9,.3*volume); break;
      case 'spider': noiseBurst('highpass',2500,.35,.25*volume); break;
      case 'enderman': noiseBurst('bandpass',420,.28,.22*volume); voice('sine',90,58,.38,.18*volume,180); break;
    }
  }
  function sfxTwang() { voice('triangle',420,160,.12,.14,1600); }
  function sfxThunder(value) {
    if (!context) return;
    const at = context.currentTime, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    const volume = value == null ? 1 : value;
    source.buffer = noiseBuffer; source.loop = true;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, at);
    filter.frequency.exponentialRampToValueAtTime(70, at + 2.8);
    gain.gain.setValueAtTime(.001, at);
    gain.gain.exponentialRampToValueAtTime(1.3 * volume, at + .06);
    gain.gain.exponentialRampToValueAtTime(.55 * volume, at + .5);
    gain.gain.exponentialRampToValueAtTime(.001, at + 3);
    source.connect(filter); filter.connect(gain); gain.connect(master);
    source.start(at); source.stop(at + 3.1);
    voice('sine',70,28,1.6,.5*volume,200);
  }

  function makeAmbientNoiseBuffer(seconds) {
    const length = context.sampleRate * seconds;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0;i<length;i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
  function ensureAmbient() {
    if (!context || ambient.ready) return;
    ambient.ready = true;
    const noise = makeAmbientNoiseBuffer(3);
    function chain(filterType, frequency, q, baseGain) {
      const source = context.createBufferSource(); source.buffer = noise; source.loop = true;
      const filter = context.createBiquadFilter(); filter.type = filterType; filter.frequency.value = frequency; filter.Q.value = q || .7;
      const gain = context.createGain(); gain.gain.value = 0;
      source.connect(filter); filter.connect(gain); gain.connect(master); source.start(0, Math.random() * 2);
      return { g:gain, f:filter, s:source, base:baseGain || .08 };
    }
    const forest = chain('bandpass',1800,.6,.04);
    const bird = context.createOscillator(); bird.type='sine'; bird.frequency.value=1400;
    const birdFM = context.createOscillator(); birdFM.frequency.value=4.5;
    const birdFMGain = context.createGain(); birdFMGain.gain.value=180;
    birdFM.connect(birdFMGain); birdFMGain.connect(bird.frequency);
    const birdGain = context.createGain(); birdGain.gain.value=0;
    const birdFilter = context.createBiquadFilter(); birdFilter.type='bandpass'; birdFilter.frequency.value=2200; birdFilter.Q.value=4;
    bird.connect(birdFilter); birdFilter.connect(birdGain); birdGain.connect(master);
    bird.start(); birdFM.start();
    ambient.nodes[0] = { g:forest.g, extraG:birdGain, base:.045, extraBase:.025, f:forest.f };

    const cave = chain('lowpass',220,.9,.06);
    ambient.nodes[1] = { g:cave.g, base:.07, f:cave.f, dripT:0 };

    const swampOsc=context.createOscillator(); swampOsc.type='sawtooth'; swampOsc.frequency.value=110;
    const swampLfo=context.createOscillator(); swampLfo.frequency.value=1.8;
    const swampLfoGain=context.createGain(); swampLfoGain.gain.value=40;
    swampLfo.connect(swampLfoGain); swampLfoGain.connect(swampOsc.frequency);
    const swampFilter=context.createBiquadFilter(); swampFilter.type='lowpass'; swampFilter.frequency.value=400;
    const swampGain=context.createGain(); swampGain.gain.value=0;
    swampOsc.connect(swampFilter); swampFilter.connect(swampGain); swampGain.connect(master);
    swampOsc.start(); swampLfo.start();
    const swampNoise = chain('bandpass',600,.5,.03);
    ambient.nodes[2] = { g:swampGain, extraG:swampNoise.g, base:.035, extraBase:.02 };

    const nether = chain('lowpass',140,.8,.08), netherWind = chain('bandpass',900,.4,.04);
    ambient.nodes[3] = { g:nether.g, extraG:netherWind.g, base:.09, extraBase:.035 };

    const ocean = chain('bandpass',500,.7,.06);
    const oceanLfo=context.createOscillator(); oceanLfo.frequency.value=.12;
    const oceanLfoGain=context.createGain(); oceanLfoGain.gain.value=280;
    oceanLfo.connect(oceanLfoGain); oceanLfoGain.connect(ocean.f.frequency); oceanLfo.start();
    ambient.nodes[4] = { g:ocean.g, base:.07, f:ocean.f };
  }

  function ambientKindFromWorld(environment) {
    const env = environment || getEnvironment() || {};
    const { world, state, dimension, player, BIOME, exposedSky } = env;
    if (!world || state === 'menu' || !player || typeof exposedSky !== 'function') return -1;
    if (dimension === 'nether') return 3;
    const column = world.column(Math.floor(player.x), Math.floor(player.z));
    const under = !exposedSky(player.x, player.y + 1.2, player.z) && player.y < column.h - 3;
    if (under) return 1;
    const biome = column.biome;
    if (biome === BIOME.OCEAN || biome === BIOME.BEACH || biome === BIOME.RIVER || biome === BIOME.MANGROVE) return 4;
    if (biome === BIOME.SWAMP) return 2;
    if (biome === BIOME.FOREST || biome === BIOME.BIRCH || biome === BIOME.JUNGLE ||
        biome === BIOME.PLAINS || biome === BIOME.SAVANNA || biome === BIOME.CHERRY) return 0;
    return -1;
  }

  function updateAmbient(deltaSeconds, environment) {
    if (!context) return;
    ensureAmbient();
    const env = environment || getEnvironment() || {};
    const { world, dimension, player, exposedSky, SEA } = env;
    const wanted = ambientKindFromWorld(env);
    const at = context.currentTime, fadeTime = .8;
    let depthMultiplier = 1;
    if (world && dimension === 'overworld' && player) {
      const column = world.column(Math.floor(player.x), Math.floor(player.z));
      if (!exposedSky(player.x, player.y + 1.2, player.z)) {
        const depth = Math.max(0, (column.h || SEA) - (player.y | 0));
        depthMultiplier = Math.max(.05, 1 - depth / 28);
      }
    }
    for (const id in ambient.nodes) {
      const node = ambient.nodes[id], active = +id === wanted;
      const surface = +id !== 1, multiplier = surface ? depthMultiplier : 1;
      setGain(node.g.gain, active ? (node.base || .05) * multiplier : 0, fadeTime / 3);
      if (node.extraG) setGain(node.extraG.gain, active ? (node.extraBase || .02) * multiplier : 0, fadeTime / 3);
    }
    if (wanted === 1 && ambient.nodes[1]) {
      ambient.nodes[1].dripT = (ambient.nodes[1].dripT || 0) - deltaSeconds;
      if (ambient.nodes[1].dripT <= 0) {
        ambient.nodes[1].dripT = 1.5 + Math.random() * 3.5;
        try {
          const oscillator = context.createOscillator(); oscillator.type = 'sine'; oscillator.frequency.value = 800 + Math.random() * 600;
          const gain = context.createGain();
          gain.gain.setValueAtTime(.001, at); gain.gain.exponentialRampToValueAtTime(.08, at + .02); gain.gain.exponentialRampToValueAtTime(.001, at + .18);
          oscillator.connect(gain); gain.connect(master); oscillator.start(at); oscillator.stop(at + .2);
        } catch {}
      }
    }
    ambient.current = wanted;
  }

  function ensureWeatherLoops() {
    if (!context || rainGain) return;
    const length = context.sampleRate * 3;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0;i<length;i++) data[i] = Math.random() * 2 - 1;
    const makeLoop = (type, frequency, q) => {
      const source=context.createBufferSource(); source.buffer=buffer; source.loop=true;
      const filter=context.createBiquadFilter(); filter.type=type; filter.frequency.value=frequency; filter.Q.value=q || .7;
      const gain=context.createGain(); gain.gain.value=0;
      source.connect(filter); filter.connect(gain); gain.connect(weatherBus || master); source.start(0,Math.random()*2);
      return { gain, filter, source };
    };
    const rain = makeLoop('bandpass',2600,.45), wind = makeLoop('lowpass',420,.8);
    rainGain = rain.gain;
    windGain = wind.gain;
    weatherLfo = context.createOscillator();
    const lfoGain = context.createGain();
    weatherLfo.frequency.value=.13; lfoGain.gain.value=.03;
    weatherLfo.connect(lfoGain); lfoGain.connect(windGain.gain); weatherLfo.start();
  }

  function updateWeatherAudio({ sim, state, weather } = {}) {
    if (!context) return;
    ensureWeatherLoops();
    if (!rainGain) return;
    const env = getEnvironment() || {};
    const { world, dimension, player, exposedSky, SEA } = env;
    const at = context.currentTime;
    const active = !!sim && state !== 'menu';
    let depthFade = 1;
    if (world && dimension === 'overworld' && player) {
      const column = world.column(Math.floor(player.x), Math.floor(player.z));
      if (!exposedSky(player.x, player.y + 1.2, player.z)) {
        const depth = Math.max(0, (column.h || SEA) - (player.y | 0));
        depthFade = Math.max(.02, 1 - depth / 22);
      }
    }
    const rain = active
      ? .26 * weather.pk * (weather.kind === 1 ? 1 : 0) * (.18 + .82 * weather.expo) * depthFade
      : 0;
    const wind = active
      ? (.03 + (.16 * weather.sky + (weather.kind === 2 ? .1 * weather.pk : 0)) * (.35 + .65 * weather.expo) * depthFade)
      : 0;
    setGain(rainGain.gain, rain, .4);
    setGain(windGain.gain, wind, .5);
  }

  function setVolumes(values = {}) {
    if (Number.isFinite(values.master)) masterVolume = Math.max(0, Math.min(1, values.master));
    if (Number.isFinite(values.music)) musicVolume = Math.max(0, Math.min(1, values.music));
    if (Number.isFinite(values.sfx)) sfxVolume = Math.max(0, Math.min(1, values.sfx));
    if (Number.isFinite(values.weather)) weatherVolume = Math.max(0, Math.min(1, values.weather));
    if (context) {
      setGain(master && master.gain, masterVolume);
      setGain(musicGain && musicGain.gain, musicVolume);
      setGain(sfxBus && sfxBus.gain, sfxVolume);
      setGain(weatherBus && weatherBus.gain, weatherVolume);
    }
    return getVolumes();
  }

  function getVolumes() {
    return { master:masterVolume, music:musicVolume, sfx:sfxVolume, weather:weatherVolume };
  }

  async function stop() {
    if (musicTimer !== null) {
      cancel(musicTimer);
      musicTimer = null;
    }
    const current = context;
    context = null;
    master = musicGain = sfxBus = weatherBus = noiseBuffer = null;
    rainGain = windGain = weatherLfo = null;
    ambient.ready = false; ambient.current = -1; ambient.nodes = {};
    if (current && typeof current.close === 'function' && current.state !== 'closed') {
      try { await current.close(); } catch {}
    }
  }

  function diagnostics() {
    return {
      initialized:!!context,
      contextState:context ? context.state : 'closed',
      timerActive:musicTimer !== null,
      persistentBuses:[master,musicGain,sfxBus,weatherBus].filter(Boolean).length,
      ambientReady:ambient.ready,
      weatherReady:!!rainGain
    };
  }

  return {
    init, resume, startMusicLoop, sfx, pop, oink, voice, noiseBurst,
    sfxHurt, sfxEat, sfxBoom, sfxMob, sfxTwang, sfxThunder,
    updateAmbient, updateWeatherAudio, setVolumes, getVolumes,
    getAudioContext:() => context,
    getNoiseBuffer:() => noiseBuffer,
    getMasterBus:() => master,
    getWeatherBus:() => weatherBus,
    diagnostics, stop
  };
}
